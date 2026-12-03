/**
 * BackofficeService — Lógica de negocio del módulo Mi Taller.
 *
 * Coordina clientes, proyectos, facturas, gastos y presupuestos.
 * Implementa reglas: facturas no se eliminan (solo cancelar), auditoría, etc.
 */

import { AppError } from "../../domain/shared/errors";
import type { AuditLog, Clock, IdGenerator } from "../ports";
import type { CustomerRepository, ProjectRepository, InvoiceRepository, ExpenseRepository, EstimateRepository } from "../ports/backoffice-ports";
import type { CustomerData, ProjectData, InvoiceData, ExpenseData, EstimateData, DashboardMetrics, Invoice, Expense, Project } from "../../domain/backoffice/entities";

export class BackofficeService {
  constructor(
    private customers: CustomerRepository,
    private projects: ProjectRepository,
    private invoices: InvoiceRepository,
    private expenses: ExpenseRepository,
    private estimates: EstimateRepository,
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
    await this.getCustomer(id); // verificar que existe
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

  async searchCustomers(query: string) {
    if (!query || query.length < 2) return [];
    return this.customers.search(query);
  }

  /* ════════════════════ PROYECTOS ════════════════════ */

  async listProjects() {
    return this.projects.list();
  }

  async listProjectsByCustomer(customerId: string) {
    await this.getCustomer(customerId); // verificar cliente
    return this.projects.listByCustomer(customerId);
  }

  async getProject(id: string) {
    const project = await this.projects.get(id);
    if (!project) throw new AppError("not_found", `Proyecto ${id} no encontrado`);
    return project;
  }

  async createProject(customerId: string, data: ProjectData, actor: string) {
    await this.getCustomer(customerId); // verificar cliente
    const id = this.ids.next("prj");
    const now = this.clock.now().toISOString();
    const project = await this.projects.create({
      ...data,
      customerId,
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
    await this.getProject(id); // verificar que existe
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

  /* ════════════════════ FACTURAS ════════════════════ */

  async listInvoices() {
    return this.invoices.list();
  }

  async listInvoicesByCustomer(customerId: string) {
    await this.getCustomer(customerId);
    return this.invoices.listByCustomer(customerId);
  }

  async listInvoicesByStatus(status: "draft" | "pending" | "paid" | "overdue" | "cancelled") {
    return this.invoices.listByStatus(status);
  }

  async getInvoice(id: string) {
    const invoice = await this.invoices.get(id);
    if (!invoice) throw new AppError("not_found", `Factura ${id} no encontrada`);
    return invoice;
  }

  async createInvoice(data: InvoiceData, actor: string) {
    if (data.customerId) await this.getCustomer(data.customerId);
    if (data.projectId) await this.getProject(data.projectId);

    const id = this.ids.next("inv");
    const now = this.clock.now().toISOString();
    const invoice = await this.invoices.create({
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    } as any);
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
    await this.getInvoice(id); // verificar que existe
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
   * Marcar factura como pagada. Mejor que eliminar:
   * garantiza auditoría y no rompe presupuestos.
   */
  async markInvoiceAsPaid(id: string, paidAmount: string, paidDate: string, paymentMethod: string, actor: string) {
    await this.getInvoice(id);
    return this.updateInvoice(
      id,
      {
        status: "paid",
        paidAmount,
        paidDate,
        paymentMethod,
      },
      actor,
    );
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

  /* ════════════════════ PRESUPUESTOS ════════════════════ */

  async listEstimates() {
    return this.estimates.list();
  }

  async listEstimatesByCustomer(customerId: string) {
    await this.getCustomer(customerId);
    return this.estimates.listByCustomer(customerId);
  }

  async listEstimatesByStatus(status: "draft" | "sent" | "accepted" | "rejected" | "expired") {
    return this.estimates.listByStatus(status);
  }

  async getEstimate(id: string) {
    const estimate = await this.estimates.get(id);
    if (!estimate) throw new AppError("not_found", `Presupuesto ${id} no encontrado`);
    return estimate;
  }

  async createEstimate(data: EstimateData, actor: string) {
    if (data.customerId) await this.getCustomer(data.customerId);

    const id = this.ids.next("est");
    const now = this.clock.now().toISOString();
    const estimate = await this.estimates.create({
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    } as any);
    await this.audit.append({
      at: now,
      actor,
      action: "backoffice.estimate.created",
      collection: "estimates",
      targetId: id,
    });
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

  /* ════════════════════ DASHBOARD ════════════════════ */

  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const invoices = await this.invoices.list();
    const expenses = await this.expenses.list();
    const projects = await this.projects.list();
    const customers = await this.customers.list();
    const estimates = await this.estimates.list();

    // Ingresos: invoices pagadas
    const paidInvoices = invoices.filter((i: Invoice) => i.status === "paid");
    const totalRevenue = paidInvoices.reduce((acc: number, i: Invoice) => {
      const amount = parseFloat(i.amount) || 0;
      const taxRate = parseFloat(i.taxRate) || 0;
      return acc + amount * (1 + taxRate / 100);
    }, 0);

    // Pagos pendientes
    const pendingInvoices = invoices.filter((i: Invoice) => i.status === "pending" || i.status === "overdue");
    const outstandingPayments = pendingInvoices.reduce((acc: number, i: Invoice) => {
      const amount = parseFloat(i.amount) || 0;
      const taxRate = parseFloat(i.taxRate) || 0;
      return acc + amount * (1 + taxRate / 100);
    }, 0);

    // Gastos
    const totalExpenses = expenses.reduce((acc: number, e: Expense) => {
      const amount = parseFloat(e.amount) || 0;
      const taxRate = parseFloat(e.taxRate) || 0;
      return acc + amount * (1 + taxRate / 100);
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

    // Health score: porcentaje de facturas pagadas a tiempo (simple)
    const onTimeInvoices = invoices.filter((i: Invoice) => i.status === "paid" && (!i.dueDate || i.paidDate! <= i.dueDate)).length;
    const overallHealthScore = invoices.length > 0 ? Math.round((onTimeInvoices / invoices.length) * 100) : 100;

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
