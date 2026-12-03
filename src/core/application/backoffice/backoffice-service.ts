/**
 * BackofficeService — Lógica de negocio del módulo Mi Taller.
 *
 * Coordina clientes, proyectos, facturas, gastos, presupuestos y pagos.
 * Implementa reglas: facturas no se eliminan (solo cancelar), auditoría, anti-duplicados en pagos.
 */

import crypto from "crypto";
import { AppError } from "../../domain/shared/errors";
import type { AuditLog, Clock, IdGenerator } from "../ports";
import type {
  CustomerRepository,
  ProjectRepository,
  InvoiceRepository,
  InvoiceLineItemRepository,
  ExpenseRepository,
  EstimateRepository,
  EstimateLineItemRepository,
  PaymentRepository,
} from "../ports/backoffice-ports";
import type {
  CustomerData,
  ProjectData,
  InvoiceData,
  ExpenseData,
  EstimateData,
  EstimateLineItemData,
  InvoiceLineItemData,
  PaymentData,
  PaymentInputData,
  DashboardMetrics,
  Invoice,
  Expense,
  Project,
  Estimate,
  Payment,
} from "../../domain/backoffice/entities";

export class BackofficeService {
  constructor(
    private customers: CustomerRepository,
    private projects: ProjectRepository,
    private invoices: InvoiceRepository,
    private invoiceLineItems: InvoiceLineItemRepository,
    private expenses: ExpenseRepository,
    private estimates: EstimateRepository,
    private estimateLineItems: EstimateLineItemRepository,
    private payments: PaymentRepository,
    private audit: AuditLog,
    private clock: Clock,
    private ids: IdGenerator,
  ) {}

  /* ════════════════════ CLIENTES ════════════════════ */

  async listCustomers() {
    return this.customers.list();
  }

  async getCustomer(id: string) {
    const customer = await this.customers.get(id);
    if (!customer) throw new AppError("not_found", `Cliente ${id} no encontrado`);
    return customer;
  }

  async createCustomer(data: CustomerData, actor: string) {
    const id = this.ids.next("cus");
    const now = this.clock.now().toISOString();
    const customer = await this.customers.create({
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    } as any);
    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.customer.created",
      collection: "customers",
      targetId: id,
    });
    return customer;
  }

  async updateCustomer(id: string, data: Partial<CustomerData>, actor: string) {
    await this.getCustomer(id);
    const now = this.clock.now().toISOString();
    const customer = await this.customers.update(id, data);
    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.customer.updated",
      collection: "customers",
      targetId: id,
    });
    return customer;
  }

  /* ════════════════════ PROYECTOS ════════════════════ */

  async listProjects() {
    return this.projects.list();
  }

  async listProjectsByCustomer(customerId: string) {
    await this.getCustomer(customerId);
    return this.projects.listByCustomer(customerId);
  }

  async getProject(id: string) {
    const project = await this.projects.get(id);
    if (!project) throw new AppError("not_found", `Proyecto ${id} no encontrado`);
    return project;
  }

  async createProject(data: ProjectData, actor: string) {
    if (data.customerId) await this.getCustomer(data.customerId);

    const id = this.ids.next("prj");
    const now = this.clock.now().toISOString();
    const project = await this.projects.create({
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    } as any);
    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.project.created",
      collection: "projects",
      targetId: id,
    });
    return project;
  }

  async updateProject(id: string, data: Partial<ProjectData>, actor: string) {
    await this.getProject(id);
    const now = this.clock.now().toISOString();
    const project = await this.projects.update(id, data);
    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.project.updated",
      collection: "projects",
      targetId: id,
    });
    return project;
  }

  /* ════════════════════ PRESUPUESTOS ════════════════════ */

  async listEstimates() {
    return this.estimates.list();
  }

  async listEstimatesByCustomer(customerId: string) {
    await this.getCustomer(customerId);
    return this.estimates.listByCustomer(customerId);
  }

  async getEstimate(id: string) {
    const estimate = await this.estimates.get(id);
    if (!estimate) throw new AppError("not_found", `Presupuesto ${id} no encontrado`);
    return estimate;
  }

  /**
   * Crear presupuesto con múltiples partidas.
   * Las partidas se pasan como array y se persisten por separado.
   */
  async createEstimate(
    data: Omit<EstimateData, "id" | "createdAt" | "updatedAt">,
    lineItems: Array<Omit<EstimateLineItemData, "id" | "estimateId" | "createdAt" | "updatedAt">>,
    actor: string,
  ) {
    if (data.customerId) await this.getCustomer(data.customerId);

    const id = this.ids.next("est");
    const now = this.clock.now().toISOString();

    await this.estimates.create({
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    } as any);

    // Persistir partidas
    for (let i = 0; i < lineItems.length; i++) {
      const lineId = this.ids.next("line");
      await this.estimateLineItems.create({
        ...lineItems[i],
        id: lineId,
        estimateId: id,
        sequence: i,
        createdAt: now,
        updatedAt: now,
      } as any);
    }

    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.estimate.created",
      collection: "estimates",
      targetId: id,
    });

    // Retornar el presupuesto completo con lineItems incluidos
    const estimate = await this.estimates.get(id);
    if (!estimate) throw new AppError("not_found", "Presupuesto no encontrado después de crearlo");
    return estimate;
  }

  async updateEstimate(id: string, data: Partial<EstimateData>, actor: string) {
    await this.getEstimate(id);
    const now = this.clock.now().toISOString();
    const estimate = await this.estimates.update(id, data);
    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.estimate.updated",
      collection: "estimates",
      targetId: id,
    });
    return estimate;
  }

  /**
   * Marcar presupuesto como aceptado. Puede generar un Proyecto automático.
   */
  async acceptEstimate(id: string, actor: string) {
    const estimate = await this.getEstimate(id);
    if (estimate.status !== "sent" && estimate.status !== "draft") {
      throw new AppError("conflict", "Solo presupuestos en borrador o enviados pueden aceptarse");
    }

    const now = this.clock.now().toISOString();
    let updated = await this.estimates.update(id, {
      status: "accepted",
      acceptedAt: now,
    });

    // Generar Project automáticamente si no existe
    if (!estimate.projectId) {
      const projectId = this.ids.next("prj");
      const project = await this.projects.create({
        id: projectId,
        customerId: estimate.customerId,
        title: `Proyecto desde ${estimate.estimateNumber}`,
        description: "",
        startDate: now,
        endDate: null as any,
        status: "in_progress",
        budget: estimate.totalAmount,
        productIds: [],
        estimatedQuantity: "1",
        notes: "",
        internalNotes: `Generado desde presupuesto ${estimate.estimateNumber}`,
        createdAt: now,
        updatedAt: now,
      } as any);

      // Vincular presupuesto a proyecto
      updated = await this.estimates.update(id, { projectId: project.id });
    }

    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.estimate.accepted",
      collection: "estimates",
      targetId: id,
    });

    return updated;
  }

  /* ════════════════════ FACTURAS ════════════════════ */

  async listInvoices() {
    return this.invoices.list();
  }

  async listInvoicesByCustomer(customerId: string) {
    await this.getCustomer(customerId);
    return this.invoices.listByCustomer(customerId);
  }

  async listInvoicesByStatus(status: "draft" | "issued" | "sent" | "paid" | "partial" | "overdue" | "cancelled") {
    return this.invoices.listByStatus(status);
  }

  async getInvoice(id: string) {
    const invoice = await this.invoices.get(id);
    if (!invoice) throw new AppError("not_found", `Factura ${id} no encontrada`);
    return invoice;
  }

  /**
   * Crear factura con múltiples partidas.
   * Puede vincularse a un presupuesto existente.
   */
  async createInvoice(
    data: Omit<InvoiceData, "id" | "createdAt" | "updatedAt">,
    lineItems: Array<Omit<InvoiceLineItemData, "id" | "invoiceId" | "createdAt" | "updatedAt">>,
    actor: string,
  ) {
    if (data.customerId) await this.getCustomer(data.customerId);
    if (data.projectId) await this.getProject(data.projectId);
    if (data.estimateId) await this.getEstimate(data.estimateId);

    const id = this.ids.next("inv");
    const now = this.clock.now().toISOString();

    const invoice = await this.invoices.create({
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    } as any);

    // Persistir partidas
    for (let i = 0; i < lineItems.length; i++) {
      const lineId = this.ids.next("line");
      await this.invoiceLineItems.create({
        ...lineItems[i],
        id: lineId,
        invoiceId: id,
        sequence: i,
        createdAt: now,
        updatedAt: now,
      } as any);
    }

    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.invoice.created",
      collection: "invoices",
      targetId: id,
    });

    return invoice;
  }

  async updateInvoice(id: string, data: Partial<InvoiceData>, actor: string) {
    await this.getInvoice(id);
    const now = this.clock.now().toISOString();
    const invoice = await this.invoices.update(id, data);
    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.invoice.updated",
      collection: "invoices",
      targetId: id,
    });
    return invoice;
  }

  /**
   * Marcar factura como cancelada. Nunca elimina para preservar auditoría.
   */
  async cancelInvoice(id: string, reason: string, actor: string) {
    const invoice = await this.getInvoice(id);
    if (invoice.status === "cancelled") {
      throw new AppError("conflict", "Factura ya está cancelada");
    }

    const now = this.clock.now().toISOString();
    const updated = await this.invoices.update(id, {
      status: "cancelled",
      internalNotes: `${invoice.internalNotes || ""}\n[${now}] Cancelada: ${reason}`,
    });

    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.invoice.cancelled",
      collection: "invoices",
      targetId: id,
    });

    return updated;
  }

  /* ════════════════════ PAGOS ════════════════════ */

  /**
   * Registrar pago con garantía anti-duplicados vía idempotencyKey.
   * Si el mismo pago se registra dos veces (mismo presupuesto, monto, fecha),
   * devuelve el pago existente sin duplicar.
   */
  async recordPayment(
    data: PaymentInputData,
    actor: string,
  ): Promise<Payment> {
    if (data.estimateId) await this.getEstimate(data.estimateId);
    if (data.projectId) await this.getProject(data.projectId);
    if (data.invoiceId) await this.getInvoice(data.invoiceId);

    // Generar idempotencyKey: hash del presupuesto + monto + fecha + método
    const idempotencyKey = crypto
      .createHash("sha256")
      .update(
        `${data.estimateId || ""}:${data.amount}:${data.date}:${data.method}`,
      )
      .digest("hex");

    // Verificar si ya existe
    const existing = await this.payments.getByIdempotencyKey(idempotencyKey);
    if (existing) {
      return existing;
    }

    // Crear nuevo pago
    const id = this.ids.next("pay");
    const now = this.clock.now().toISOString();
    const payment = await this.payments.create({
      id,
      estimateId: data.estimateId,
      projectId: data.projectId,
      invoiceId: data.invoiceId,
      amount: data.amount,
      method: data.method,
      reference: data.reference,
      date: data.date,
      notes: data.notes,
      status: "recorded",
      idempotencyKey,
      recordedBy: actor,
      confirmedAt: null,
      confirmedBy: null,
      createdAt: now,
      updatedAt: now,
    } as PaymentData);

    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.payment.recorded",
      collection: "payments",
      targetId: id,
    });

    return payment;
  }

  /**
   * Obtener pago por ID.
   */
  async getPayment(id: string): Promise<Payment> {
    const payment = await this.payments.get(id);
    if (!payment) throw new AppError("not_found", `Pago ${id} no encontrado`);
    return payment;
  }

  /**
   * Confirmar pago (verificación manual o automática).
   */
  async confirmPayment(id: string, actor: string) {
    const payment = await this.payments.get(id);
    if (!payment) throw new AppError("not_found", `Pago ${id} no encontrado`);
    if (payment.status === "confirmed") {
      throw new AppError("conflict", "Pago ya confirmado");
    }

    const now = this.clock.now().toISOString();
    const updated = await this.payments.update(id, {
      status: "confirmed",
      confirmedAt: now,
      confirmedBy: actor,
    });

    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.payment.confirmed",
      collection: "payments",
      targetId: id,
    });

    return updated;
  }

  /**
   * Cancelar pago (marca como cancelado, nunca elimina).
   */
  async cancelPayment(id: string, reason: string, actor: string) {
    const payment = await this.payments.get(id);
    if (!payment) throw new AppError("not_found", `Pago ${id} no encontrado`);
    if (payment.status === "cancelled") {
      throw new AppError("conflict", "Pago ya cancelado");
    }

    const now = this.clock.now().toISOString();
    const updated = await this.payments.update(id, {
      status: "cancelled",
      notes: `${payment.notes || ""}\n[${now}] Cancelado: ${reason}`,
    });

    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.payment.cancelled",
      collection: "payments",
      targetId: id,
    });

    return updated;
  }

  async listPaymentsByEstimate(estimateId: string) {
    await this.getEstimate(estimateId);
    return this.payments.listByEstimate(estimateId);
  }

  async listPaymentsByProject(projectId: string) {
    await this.getProject(projectId);
    return this.payments.listByProject(projectId);
  }

  async listPaymentsByInvoice(invoiceId: string) {
    await this.getInvoice(invoiceId);
    return this.payments.listByInvoice(invoiceId);
  }

  /* ════════════════════ GASTOS ════════════════════ */

  async listExpenses() {
    return this.expenses.list();
  }

  async listExpensesByProject(projectId: string) {
    await this.getProject(projectId);
    return this.expenses.listByProject(projectId);
  }

  async getExpense(id: string) {
    const expense = await this.expenses.get(id);
    if (!expense) throw new AppError("not_found", `Gasto ${id} no encontrado`);
    return expense;
  }

  async createExpense(data: ExpenseData, actor: string) {
    if (data.projectId) await this.getProject(data.projectId);

    const id = this.ids.next("exp");
    const now = this.clock.now().toISOString();
    const expense = await this.expenses.create({
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    } as any);

    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.expense.created",
      collection: "expenses",
      targetId: id,
    });

    return expense;
  }

  async updateExpense(id: string, data: Partial<ExpenseData>, actor: string) {
    await this.getExpense(id);
    const now = this.clock.now().toISOString();
    const expense = await this.expenses.update(id, data);
    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.expense.updated",
      collection: "expenses",
      targetId: id,
    });
    return expense;
  }

  /* ════════════════════ DASHBOARD ════════════════════ */

  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const invoices = await this.invoices.list();
    const expenses = await this.expenses.list();
    const projects = await this.projects.list();
    const customers = await this.customers.list();
    const estimates = await this.estimates.list();
    const payments = await this.payments.list();

    // Ingresos: sum de pagos confirmados
    const confirmedPayments = payments.filter((p: Payment) => p.status === "confirmed");
    const totalRevenue = confirmedPayments.reduce((acc: number, p: Payment) => {
      return acc + (parseFloat(p.amount) || 0);
    }, 0);

    // Pagos pendientes: sum de invoices no paid
    const unpaidInvoices = invoices.filter((i: Invoice) => i.status !== "paid" && i.status !== "cancelled");
    const outstandingPayments = unpaidInvoices.reduce((acc: number, i: Invoice) => {
      return acc + (parseFloat(i.totalAmount) || 0);
    }, 0);

    // Gastos
    const totalExpenses = expenses.reduce((acc: number, e: Expense) => {
      return acc + (parseFloat(e.amount) || 0);
    }, 0);

    const profit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? ((profit / totalRevenue) * 100).toFixed(2) : "0";

    // Proyectos
    const activeProjects = projects.filter((p: Project) => p.status === "in_progress").length;
    const completedProjects = projects.filter((p: Project) => p.status === "completed").length;

    // Clientes nuevos este mes
    const now = this.clock.now();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const newCustomersThisMonth = customers.filter((c: any) => c.createdAt >= thisMonthStart).length;

    // Presupuestos pendientes
    const pendingEstimates = estimates.filter((e: any) => e.status === "sent" || e.status === "draft").length;

    // Presupuesto promedio
    const averageProjectBudget =
      projects.length > 0
        ? (projects.reduce((acc: number, p: Project) => acc + (parseFloat(p.budget || "0") || 0), 0) / projects.length).toFixed(2)
        : "0";

    // Health score: porcentaje de facturas pagadas
    const paidInvoices = invoices.filter((i: Invoice) => i.status === "paid").length;
    const overallHealthScore = invoices.length > 0 ? Math.round((paidInvoices / invoices.length) * 100) : 100;

    return {
      totalRevenue: totalRevenue.toFixed(2),
      outstandingPayments: outstandingPayments.toFixed(2),
      totalExpenses: totalExpenses.toFixed(2),
      profit: profit.toFixed(2),
      profitMargin,
      activeProjects,
      completedProjects,
      totalCustomers: customers.length,
      newCustomersThisMonth,
      pendingEstimates,
      averageProjectBudget,
      overallHealthScore,
    };
  }
}
