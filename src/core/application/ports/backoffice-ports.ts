/**
 * Puertos (interfaces) del módulo backoffice.
 * Definen qué necesita el cerebro del exterior (persistencia, etc.).
 */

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

/** Repositorio de clientes. */
export interface CustomerRepository {
  list(): Promise<Customer[]>;
  get(id: string): Promise<Customer | null>;
  create(data: CustomerData): Promise<Customer>;
  update(id: string, data: Partial<CustomerData>): Promise<Customer>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<Customer[]>; // búsqueda por nombre/email/teléfono
}

/** Repositorio de proyectos. */
export interface ProjectRepository {
  list(): Promise<Project[]>;
  listByCustomer(customerId: string): Promise<Project[]>;
  get(id: string): Promise<Project | null>;
  create(data: ProjectData): Promise<Project>;
  update(id: string, data: Partial<ProjectData>): Promise<Project>;
  delete(id: string): Promise<void>;
}

/** Repositorio de facturas. */
export interface InvoiceRepository {
  list(): Promise<Invoice[]>;
  listByCustomer(customerId: string): Promise<Invoice[]>;
  listByProject(projectId: string): Promise<Invoice[]>;
  listByStatus(status: Invoice["status"]): Promise<Invoice[]>;
  get(id: string): Promise<Invoice | null>;
  create(data: InvoiceData): Promise<Invoice>;
  update(id: string, data: Partial<InvoiceData>): Promise<Invoice>;
  delete(id: string): Promise<void>;
  getByInvoiceNumber(invoiceNumber: string): Promise<Invoice | null>;
}

/** Repositorio de gastos. */
export interface ExpenseRepository {
  list(): Promise<Expense[]>;
  listByProject(projectId: string): Promise<Expense[]>;
  listByCategory(category: Expense["category"]): Promise<Expense[]>;
  get(id: string): Promise<Expense | null>;
  create(data: ExpenseData): Promise<Expense>;
  update(id: string, data: Partial<ExpenseData>): Promise<Expense>;
  delete(id: string): Promise<void>;
}

/** Repositorio de presupuestos. */
export interface EstimateRepository {
  list(): Promise<Estimate[]>;
  listByCustomer(customerId: string): Promise<Estimate[]>;
  listByStatus(status: Estimate["status"]): Promise<Estimate[]>;
  get(id: string): Promise<Estimate | null>;
  create(data: EstimateData): Promise<Estimate>;
  update(id: string, data: Partial<EstimateData>): Promise<Estimate>;
  delete(id: string): Promise<void>;
}

/** Repositorio de partidas de presupuesto. */
export interface EstimateLineItemRepository {
  list(): Promise<EstimateLineItem[]>;
  listByEstimate(estimateId: string): Promise<EstimateLineItem[]>;
  get(id: string): Promise<EstimateLineItem | null>;
  create(data: EstimateLineItemData): Promise<EstimateLineItem>;
  update(id: string, data: Partial<EstimateLineItemData>): Promise<EstimateLineItem>;
  delete(id: string): Promise<void>;
}

/** Repositorio de partidas de factura. */
export interface InvoiceLineItemRepository {
  list(): Promise<InvoiceLineItem[]>;
  listByInvoice(invoiceId: string): Promise<InvoiceLineItem[]>;
  get(id: string): Promise<InvoiceLineItem | null>;
  create(data: InvoiceLineItemData): Promise<InvoiceLineItem>;
  update(id: string, data: Partial<InvoiceLineItemData>): Promise<InvoiceLineItem>;
  delete(id: string): Promise<void>;
}

/** Repositorio de pagos. */
export interface PaymentRepository {
  list(): Promise<Payment[]>;
  listByEstimate(estimateId: string): Promise<Payment[]>;
  listByProject(projectId: string): Promise<Payment[]>;
  listByInvoice(invoiceId: string): Promise<Payment[]>;
  listByStatus(status: Payment["status"]): Promise<Payment[]>;
  get(id: string): Promise<Payment | null>;
  getByIdempotencyKey(key: string): Promise<Payment | null>;
  create(data: PaymentData): Promise<Payment>;
  update(id: string, data: Partial<PaymentData>): Promise<Payment>;
  delete(id: string): Promise<void>;
}
