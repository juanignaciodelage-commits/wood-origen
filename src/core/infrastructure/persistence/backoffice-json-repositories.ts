/**
 * Repositorios JSON para backoffice (Mi Taller).
 * Persistencia en archivo local: data/customers.json, data/projects.json, etc.
 *
 * Compatible con la interfaz `CustomerRepository` etc. en ports/backoffice-ports.ts
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import type {
  Customer,
  CustomerData,
  Project,
  ProjectData,
  Invoice,
  InvoiceData,
  InvoiceLineItem,
  InvoiceLineItemData,
  Expense,
  ExpenseData,
  Estimate,
  EstimateData,
  EstimateLineItem,
  EstimateLineItemData,
  Payment,
  PaymentData,
} from "../../domain/backoffice/entities";
import type {
  CustomerRepository,
  ProjectRepository,
  InvoiceRepository,
  InvoiceLineItemRepository,
  ExpenseRepository,
  EstimateRepository,
  EstimateLineItemRepository,
  PaymentRepository,
} from "../../application/ports/backoffice-ports";
import { AppError } from "../../domain/shared/errors";

/** Base de datos JSON en memoria, persistida en disco. */
class JsonDb<T extends { id: string }> {
  private data: Map<string, T> = new Map();
  private initialized = false;

  constructor(
    private filePath: string,
    private fileName: string,
  ) {}

  async init() {
    if (this.initialized) return;
    try {
      const content = await fs.readFile(this.filePath, "utf-8");
      const records = JSON.parse(content) as T[];
      this.data = new Map(records.map((r) => [r.id, r]));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      // Archivo no existe, empezar vacío
    }
    this.initialized = true;
  }

  private async save() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const records = Array.from(this.data.values());
    await fs.writeFile(this.filePath, JSON.stringify(records, null, 2));
  }

  async list(): Promise<T[]> {
    await this.init();
    return Array.from(this.data.values());
  }

  async get(id: string): Promise<T | null> {
    await this.init();
    return this.data.get(id) ?? null;
  }

  async add(record: T) {
    await this.init();
    if (this.data.has(record.id)) throw new AppError("conflict", `Registro ${record.id} ya existe`);
    this.data.set(record.id, record);
    await this.save();
    return record;
  }

  async update(id: string, fn: (record: T) => T) {
    await this.init();
    const record = this.data.get(id);
    if (!record) throw new AppError("not_found", `Registro ${id} no encontrado`);
    const updated = fn(record);
    this.data.set(id, updated);
    await this.save();
    return updated;
  }

  async delete(id: string) {
    await this.init();
    if (!this.data.has(id)) throw new AppError("not_found", `Registro ${id} no encontrado`);
    this.data.delete(id);
    await this.save();
  }
}

/* ═══════════════════ CUSTOMER ═══════════════════ */

export class JsonCustomerRepository implements CustomerRepository {
  private db: JsonDb<Customer>;

  constructor(dataDir: string) {
    this.db = new JsonDb(path.join(dataDir, "customers.json"), "customers");
  }

  async list() {
    return this.db.list();
  }

  async get(id: string) {
    return this.db.get(id);
  }

  async create(data: any) {
    return this.db.add(data);
  }

  async update(id: string, data: Partial<CustomerData>) {
    return this.db.update(id, (c) => ({ ...c, ...data, updatedAt: new Date().toISOString() }));
  }

  async delete(id: string) {
    return this.db.delete(id);
  }

  async search(query: string): Promise<Customer[]> {
    const q = query.toLowerCase();
    const all = await this.list();
    return all.filter((c) => c.name.toLowerCase().includes(q) || (c.email && c.email.toLowerCase().includes(q)) || (c.phone && c.phone.includes(q)));
  }
}

/* ═══════════════════ PROJECT ═══════════════════ */

export class JsonProjectRepository implements ProjectRepository {
  private db: JsonDb<Project>;

  constructor(dataDir: string) {
    this.db = new JsonDb(path.join(dataDir, "projects.json"), "projects");
  }

  async list() {
    return this.db.list();
  }

  async listByCustomer(customerId: string) {
    const all = await this.list();
    return all.filter((p) => p.customerId === customerId);
  }

  async get(id: string) {
    return this.db.get(id);
  }

  async create(data: any) {
    return this.db.add(data);
  }

  async update(id: string, data: Partial<ProjectData>) {
    return this.db.update(id, (p) => ({ ...p, ...data, updatedAt: new Date().toISOString() }));
  }

  async delete(id: string) {
    return this.db.delete(id);
  }
}

/* ═══════════════════ INVOICE ═══════════════════ */

export class JsonInvoiceRepository implements InvoiceRepository {
  private db: JsonDb<Invoice>;

  constructor(dataDir: string) {
    this.db = new JsonDb(path.join(dataDir, "invoices.json"), "invoices");
  }

  async list() {
    return this.db.list();
  }

  async listByCustomer(customerId: string) {
    const all = await this.list();
    return all.filter((i) => i.customerId === customerId);
  }

  async listByProject(projectId: string) {
    const all = await this.list();
    return all.filter((i) => i.projectId === projectId);
  }

  async listByStatus(status: Invoice["status"]) {
    const all = await this.list();
    return all.filter((i) => i.status === status);
  }

  async get(id: string) {
    return this.db.get(id);
  }

  async create(data: any) {
    return this.db.add(data);
  }

  async update(id: string, data: Partial<InvoiceData>) {
    return this.db.update(id, (i) => ({ ...i, ...data, updatedAt: new Date().toISOString() }));
  }

  async delete(id: string) {
    return this.db.delete(id);
  }

  async getByInvoiceNumber(invoiceNumber: string): Promise<Invoice | null> {
    const all = await this.list();
    return all.find((i) => i.invoiceNumber === invoiceNumber) ?? null;
  }
}

/* ═══════════════════ EXPENSE ═══════════════════ */

export class JsonExpenseRepository implements ExpenseRepository {
  private db: JsonDb<Expense>;

  constructor(dataDir: string) {
    this.db = new JsonDb(path.join(dataDir, "expenses.json"), "expenses");
  }

  async list() {
    return this.db.list();
  }

  async listByProject(projectId: string) {
    const all = await this.list();
    return all.filter((e) => e.projectId === projectId);
  }

  async listByCategory(category: Expense["category"]) {
    const all = await this.list();
    return all.filter((e) => e.category === category);
  }

  async get(id: string) {
    return this.db.get(id);
  }

  async create(data: any) {
    return this.db.add(data);
  }

  async update(id: string, data: Partial<ExpenseData>) {
    return this.db.update(id, (e) => ({ ...e, ...data, updatedAt: new Date().toISOString() }));
  }

  async delete(id: string) {
    return this.db.delete(id);
  }
}

/* ═══════════════════ ESTIMATE ═══════════════════ */

export class JsonEstimateRepository implements EstimateRepository {
  private db: JsonDb<Estimate>;

  constructor(dataDir: string) {
    this.db = new JsonDb(path.join(dataDir, "estimates.json"), "estimates");
  }

  async list() {
    return this.db.list();
  }

  async listByCustomer(customerId: string) {
    const all = await this.list();
    return all.filter((e) => e.customerId === customerId);
  }

  async listByStatus(status: Estimate["status"]) {
    const all = await this.list();
    return all.filter((e) => e.status === status);
  }

  async get(id: string) {
    return this.db.get(id);
  }

  async create(data: any) {
    return this.db.add(data);
  }

  async update(id: string, data: Partial<EstimateData>) {
    return this.db.update(id, (e) => ({ ...e, ...data, updatedAt: new Date().toISOString() }));
  }

  async delete(id: string) {
    return this.db.delete(id);
  }
}

/* ═══════════════════ ESTIMATE LINE ITEM ═══════════════════ */

export class JsonEstimateLineItemRepository implements EstimateLineItemRepository {
  private db: JsonDb<EstimateLineItem>;

  constructor(dataDir: string) {
    this.db = new JsonDb(path.join(dataDir, "estimate-line-items.json"), "estimate-line-items");
  }

  async list() {
    return this.db.list();
  }

  async listByEstimate(estimateId: string) {
    const all = await this.list();
    return all.filter((item) => item.estimateId === estimateId);
  }

  async get(id: string) {
    return this.db.get(id);
  }

  async create(data: any) {
    return this.db.add(data);
  }

  async update(id: string, data: Partial<EstimateLineItemData>) {
    return this.db.update(id, (item) => ({ ...item, ...data, updatedAt: new Date().toISOString() }));
  }

  async delete(id: string) {
    return this.db.delete(id);
  }
}

/* ═══════════════════ INVOICE LINE ITEM ═══════════════════ */

export class JsonInvoiceLineItemRepository implements InvoiceLineItemRepository {
  private db: JsonDb<InvoiceLineItem>;

  constructor(dataDir: string) {
    this.db = new JsonDb(path.join(dataDir, "invoice-line-items.json"), "invoice-line-items");
  }

  async list() {
    return this.db.list();
  }

  async listByInvoice(invoiceId: string) {
    const all = await this.list();
    return all.filter((item) => item.invoiceId === invoiceId);
  }

  async get(id: string) {
    return this.db.get(id);
  }

  async create(data: any) {
    return this.db.add(data);
  }

  async update(id: string, data: Partial<InvoiceLineItemData>) {
    return this.db.update(id, (item) => ({ ...item, ...data, updatedAt: new Date().toISOString() }));
  }

  async delete(id: string) {
    return this.db.delete(id);
  }
}

/* ═══════════════════ PAYMENT ═══════════════════ */

export class JsonPaymentRepository implements PaymentRepository {
  private db: JsonDb<Payment>;

  constructor(dataDir: string) {
    this.db = new JsonDb(path.join(dataDir, "payments.json"), "payments");
  }

  async list() {
    return this.db.list();
  }

  async listByEstimate(estimateId: string) {
    const all = await this.list();
    return all.filter((p) => p.estimateId === estimateId);
  }

  async listByProject(projectId: string) {
    const all = await this.list();
    return all.filter((p) => p.projectId === projectId);
  }

  async listByInvoice(invoiceId: string) {
    const all = await this.list();
    return all.filter((p) => p.invoiceId === invoiceId);
  }

  async listByStatus(status: Payment["status"]) {
    const all = await this.list();
    return all.filter((p) => p.status === status);
  }

  async get(id: string) {
    return this.db.get(id);
  }

  async getByIdempotencyKey(key: string): Promise<Payment | null> {
    const all = await this.list();
    return all.find((p) => p.idempotencyKey === key) ?? null;
  }

  async create(data: any) {
    return this.db.add(data);
  }

  async update(id: string, data: Partial<PaymentData>) {
    return this.db.update(id, (p) => ({ ...p, ...data, updatedAt: new Date().toISOString() }));
  }

  async delete(id: string) {
    return this.db.delete(id);
  }
}
