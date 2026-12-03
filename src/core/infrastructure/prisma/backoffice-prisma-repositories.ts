/**
 * Repositorios Prisma para backoffice (Mi Taller).
 * Persistencia en base de datos relacional (SQLite, PostgreSQL, MySQL).
 */

import type { PrismaClient } from "@prisma/client";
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
import {
  mapPrismaCustomer,
  mapPrismaProject,
  mapPrismaInvoice,
  mapPrismaInvoiceLineItem,
  mapPrismaExpense,
  mapPrismaEstimate,
  mapPrismaEstimateLineItem,
  mapPrismaPayment,
} from "./backoffice-mappers";

/* ═══════════════════ CUSTOMER ═══════════════════ */

export class PrismaCustomerRepository implements CustomerRepository {
  constructor(private db: PrismaClient) {}

  async list() {
    const customers = await this.db.customer.findMany();
    return customers.map(mapPrismaCustomer);
  }

  async get(id: string) {
    const customer = await this.db.customer.findUnique({ where: { id } });
    return customer ? mapPrismaCustomer(customer) : null;
  }

  async create(data: any) {
    const customer = await this.db.customer.create({ data });
    return mapPrismaCustomer(customer);
  }

  async update(id: string, data: Partial<CustomerData>) {
    const customer = await this.db.customer.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
    return mapPrismaCustomer(customer);
  }

  async delete(id: string) {
    await this.db.customer.delete({ where: { id } });
  }

  async search(query: string): Promise<Customer[]> {
    const q = query.toLowerCase();
    const customers = await this.db.customer.findMany({
      where: {
        OR: [
          { name: { contains: q } },
          { email: { contains: q } },
          { phone: { contains: q } },
        ],
      },
    });
    return customers.map(mapPrismaCustomer);
  }
}

/* ═══════════════════ PROJECT ═══════════════════ */

export class PrismaProjectRepository implements ProjectRepository {
  constructor(private db: PrismaClient) {}

  async list() {
    const projects = await this.db.project.findMany();
    return projects.map(mapPrismaProject);
  }

  async listByCustomer(customerId: string) {
    const projects = await this.db.project.findMany({
      where: { customerId },
    });
    return projects.map(mapPrismaProject);
  }

  async get(id: string) {
    const project = await this.db.project.findUnique({ where: { id } });
    return project ? mapPrismaProject(project) : null;
  }

  async create(data: any) {
    const project = await this.db.project.create({ data });
    return mapPrismaProject(project);
  }

  async update(id: string, data: Partial<ProjectData>) {
    const project = await this.db.project.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
    return mapPrismaProject(project);
  }

  async delete(id: string) {
    await this.db.project.delete({ where: { id } });
  }
}

/* ═══════════════════ INVOICE ═══════════════════ */

export class PrismaInvoiceRepository implements InvoiceRepository {
  constructor(private db: PrismaClient) {}

  async list() {
    const invoices = await this.db.invoice.findMany({
      include: { lineItems: { orderBy: { sequence: "asc" } } },
    });
    return invoices.map(mapPrismaInvoice);
  }

  async listByCustomer(customerId: string) {
    const invoices = await this.db.invoice.findMany({
      where: { customerId },
      include: { lineItems: { orderBy: { sequence: "asc" } } },
    });
    return invoices.map(mapPrismaInvoice);
  }

  async listByProject(projectId: string) {
    const invoices = await this.db.invoice.findMany({
      where: { projectId },
      include: { lineItems: { orderBy: { sequence: "asc" } } },
    });
    return invoices.map(mapPrismaInvoice);
  }

  async listByStatus(status: Invoice["status"]) {
    const invoices = await this.db.invoice.findMany({
      where: { status },
      include: { lineItems: { orderBy: { sequence: "asc" } } },
    });
    return invoices.map(mapPrismaInvoice);
  }

  async get(id: string) {
    const invoice = await this.db.invoice.findUnique({
      where: { id },
      include: { lineItems: { orderBy: { sequence: "asc" } } },
    });
    return invoice ? mapPrismaInvoice(invoice) : null;
  }

  async create(data: any) {
    const invoice = await this.db.invoice.create({ data });
    return mapPrismaInvoice(invoice);
  }

  async update(id: string, data: Partial<InvoiceData>) {
    const invoice = await this.db.invoice.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
    return mapPrismaInvoice(invoice);
  }

  async delete(id: string) {
    await this.db.invoice.delete({ where: { id } });
  }

  async getByInvoiceNumber(invoiceNumber: string): Promise<Invoice | null> {
    const invoice = await this.db.invoice.findUnique({
      where: { invoiceNumber },
    });
    return invoice ? mapPrismaInvoice(invoice) : null;
  }
}

/* ═══════════════════ EXPENSE ═══════════════════ */

export class PrismaExpenseRepository implements ExpenseRepository {
  constructor(private db: PrismaClient) {}

  async list() {
    const expenses = await this.db.expense.findMany();
    return expenses.map(mapPrismaExpense);
  }

  async listByProject(projectId: string) {
    const expenses = await this.db.expense.findMany({
      where: { projectId },
    });
    return expenses.map(mapPrismaExpense);
  }

  async listByCategory(category: Expense["category"]) {
    const expenses = await this.db.expense.findMany({
      where: { category },
    });
    return expenses.map(mapPrismaExpense);
  }

  async get(id: string) {
    const expense = await this.db.expense.findUnique({ where: { id } });
    return expense ? mapPrismaExpense(expense) : null;
  }

  async create(data: any) {
    const expense = await this.db.expense.create({ data });
    return mapPrismaExpense(expense);
  }

  async update(id: string, data: Partial<ExpenseData>) {
    const expense = await this.db.expense.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
    return mapPrismaExpense(expense);
  }

  async delete(id: string) {
    await this.db.expense.delete({ where: { id } });
  }
}

/* ═══════════════════ ESTIMATE ═══════════════════ */

export class PrismaEstimateRepository implements EstimateRepository {
  constructor(private db: PrismaClient) {}

  async list() {
    const estimates = await this.db.estimate.findMany({
      include: { lineItems: { orderBy: { sequence: "asc" } } },
    });
    return estimates.map(mapPrismaEstimate);
  }

  async listByCustomer(customerId: string) {
    const estimates = await this.db.estimate.findMany({
      where: { customerId },
      include: { lineItems: { orderBy: { sequence: "asc" } } },
    });
    return estimates.map(mapPrismaEstimate);
  }

  async listByStatus(status: Estimate["status"]) {
    const estimates = await this.db.estimate.findMany({
      where: { status },
      include: { lineItems: { orderBy: { sequence: "asc" } } },
    });
    return estimates.map(mapPrismaEstimate);
  }

  async get(id: string) {
    const estimate = await this.db.estimate.findUnique({
      where: { id },
      include: { lineItems: { orderBy: { sequence: "asc" } } },
    });
    return estimate ? mapPrismaEstimate(estimate) : null;
  }

  async create(data: any) {
    const estimate = await this.db.estimate.create({ data });
    return mapPrismaEstimate(estimate);
  }

  async update(id: string, data: Partial<EstimateData>) {
    const estimate = await this.db.estimate.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
    return mapPrismaEstimate(estimate);
  }

  async delete(id: string) {
    await this.db.estimate.delete({ where: { id } });
  }
}

/* ═══════════════════ ESTIMATE LINE ITEM ═══════════════════ */

export class PrismaEstimateLineItemRepository implements EstimateLineItemRepository {
  constructor(private db: PrismaClient) {}

  async list() {
    const items = await this.db.estimateLineItem.findMany();
    return items.map(mapPrismaEstimateLineItem);
  }

  async listByEstimate(estimateId: string) {
    const items = await this.db.estimateLineItem.findMany({
      where: { estimateId },
      orderBy: { sequence: "asc" },
    });
    return items.map(mapPrismaEstimateLineItem);
  }

  async get(id: string) {
    const item = await this.db.estimateLineItem.findUnique({ where: { id } });
    return item ? mapPrismaEstimateLineItem(item) : null;
  }

  async create(data: any) {
    const item = await this.db.estimateLineItem.create({ data });
    return mapPrismaEstimateLineItem(item);
  }

  async update(id: string, data: Partial<EstimateLineItemData>) {
    const item = await this.db.estimateLineItem.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
    return mapPrismaEstimateLineItem(item);
  }

  async delete(id: string) {
    await this.db.estimateLineItem.delete({ where: { id } });
  }
}

/* ═══════════════════ INVOICE LINE ITEM ═══════════════════ */

export class PrismaInvoiceLineItemRepository implements InvoiceLineItemRepository {
  constructor(private db: PrismaClient) {}

  async list() {
    const items = await this.db.invoiceLineItem.findMany();
    return items.map(mapPrismaInvoiceLineItem);
  }

  async listByInvoice(invoiceId: string) {
    const items = await this.db.invoiceLineItem.findMany({
      where: { invoiceId },
      orderBy: { sequence: "asc" },
    });
    return items.map(mapPrismaInvoiceLineItem);
  }

  async get(id: string) {
    const item = await this.db.invoiceLineItem.findUnique({ where: { id } });
    return item ? mapPrismaInvoiceLineItem(item) : null;
  }

  async create(data: any) {
    const item = await this.db.invoiceLineItem.create({ data });
    return mapPrismaInvoiceLineItem(item);
  }

  async update(id: string, data: Partial<InvoiceLineItemData>) {
    const item = await this.db.invoiceLineItem.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
    return mapPrismaInvoiceLineItem(item);
  }

  async delete(id: string) {
    await this.db.invoiceLineItem.delete({ where: { id } });
  }
}

/* ═══════════════════ PAYMENT ═══════════════════ */

export class PrismaPaymentRepository implements PaymentRepository {
  constructor(private db: PrismaClient) {}

  async list() {
    const payments = await this.db.payment.findMany();
    return payments.map(mapPrismaPayment);
  }

  async listByEstimate(estimateId: string) {
    const payments = await this.db.payment.findMany({
      where: { estimateId },
    });
    return payments.map(mapPrismaPayment);
  }

  async listByProject(projectId: string) {
    const payments = await this.db.payment.findMany({
      where: { projectId },
    });
    return payments.map(mapPrismaPayment);
  }

  async listByInvoice(invoiceId: string) {
    const payments = await this.db.payment.findMany({
      where: { invoiceId },
    });
    return payments.map(mapPrismaPayment);
  }

  async listByStatus(status: Payment["status"]) {
    const payments = await this.db.payment.findMany({
      where: { status },
    });
    return payments.map(mapPrismaPayment);
  }

  async get(id: string) {
    const payment = await this.db.payment.findUnique({ where: { id } });
    return payment ? mapPrismaPayment(payment) : null;
  }

  async getByIdempotencyKey(key: string): Promise<Payment | null> {
    const payment = await this.db.payment.findUnique({
      where: { idempotencyKey: key },
    });
    return payment ? mapPrismaPayment(payment) : null;
  }

  async create(data: any) {
    const payment = await this.db.payment.create({ data });
    return mapPrismaPayment(payment);
  }

  async update(id: string, data: Partial<PaymentData>) {
    const payment = await this.db.payment.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
    return mapPrismaPayment(payment);
  }

  async delete(id: string) {
    await this.db.payment.delete({ where: { id } });
  }
}
