/**
 * Esquemas Zod para módulo de backoffice (Mi Taller).
 * El "cerebro" privado: clientes, proyectos, facturas, gastos, presupuestos.
 */

import { z } from "zod";
import { priceSchema, type Price } from "../shared/price";
import { seoSchema } from "../shared/seo";

/* ───────── CLIENTE (Customer) ───────── */
export const customerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(200),
  email: z.string().email().optional().nullable(),
  phone: z.string().max(20).optional().nullable(),
  address: z.string().max(400).optional().nullable(),
  city: z.string().max(80).optional().nullable(),
  postalCode: z.string().max(20).optional().nullable(),
  country: z.string().max(80).optional().nullable(),
  taxId: z.string().max(50).optional().nullable(), // NIF/CIF
  notes: z.string().max(2000).default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type CustomerData = Omit<z.infer<typeof customerSchema>, "id" | "createdAt" | "updatedAt">;
export type Customer = z.infer<typeof customerSchema>;

/* ───────── PROYECTO (Project) ───────── */
export const projectSchema = z.object({
  id: z.string().min(1),
  customerId: z.string().min(1),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).default(""),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional().nullable(),
  status: z.enum(["in_progress", "completed", "on_hold", "cancelled"]).default("in_progress"),
  budget: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).optional().nullable(), // decimal string
  productIds: z.array(z.string()).default([]), // relación con productos públicos
  estimatedQuantity: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).optional().nullable(),
  notes: z.string().max(2000).default(""),
  internalNotes: z.string().max(2000).default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type ProjectData = Omit<z.infer<typeof projectSchema>, "id" | "createdAt" | "updatedAt">;
export type Project = z.infer<typeof projectSchema>;

/* ───────── FACTURA (Invoice) ───────── */
export const invoiceLineItemSchema = z.object({
  id: z.string().min(1),
  invoiceId: z.string().min(1),
  concept: z.string().min(1).max(400),
  quantity: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  unit: z.string().max(20).default("un"),
  unitPrice: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  discountPercent: z.string().regex(/^\d{1,3}(\.\d{1,2})?$/).default("0"),
  subtotalAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  sequence: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type InvoiceLineItemData = Omit<z.infer<typeof invoiceLineItemSchema>, "id" | "createdAt" | "updatedAt">;
export type InvoiceLineItem = z.infer<typeof invoiceLineItemSchema>;

export const invoiceSchema = z.object({
  id: z.string().min(1),
  estimateId: z.string().optional().nullable(),
  customerId: z.string().min(1),
  projectId: z.string().optional().nullable(),
  invoiceNumber: z.string().min(1).max(20).regex(/^[A-Z0-9\-]+$/),
  lineItems: z.array(invoiceLineItemSchema).default([]),
  subtotalAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  taxRate: z.string().regex(/^\d{1,3}(\.\d{1,2})?$/).default("21"),
  taxAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  totalAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  status: z.enum(["draft", "issued", "sent", "paid", "partial", "overdue", "cancelled"]).default("draft"),
  issuedAt: z.string().datetime().optional().nullable(),
  dueDate: z.string().datetime(),
  notes: z.string().max(2000).default(""),
  internalNotes: z.string().max(2000).default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type InvoiceData = Omit<z.infer<typeof invoiceSchema>, "id" | "createdAt" | "updatedAt" | "lineItems">;
export type Invoice = z.infer<typeof invoiceSchema>;

/* ───────── MOVIMIENTO DE PAGO (Payment) ───────── */
export const paymentSchema = z.object({
  id: z.string().min(1),
  estimateId: z.string().min(1),
  projectId: z.string().optional().nullable(),
  invoiceId: z.string().optional().nullable(),
  amount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  method: z.string().max(50).default("transfer"), // transfer | cash | check | card
  reference: z.string().max(100).optional().nullable(), // nº cheque, transferencia
  date: z.string().datetime(),
  status: z.enum(["recorded", "confirmed", "cancelled"]).default("recorded"),
  idempotencyKey: z.string().min(32).max(64), // hash para anti-duplicados
  recordedBy: z.string().min(1),
  confirmedAt: z.string().datetime().optional().nullable(),
  confirmedBy: z.string().optional().nullable(),
  notes: z.string().max(2000).default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type PaymentData = Omit<z.infer<typeof paymentSchema>, "id" | "createdAt" | "updatedAt">;
export type PaymentInputData = Omit<PaymentData, "status" | "idempotencyKey" | "recordedBy" | "confirmedAt" | "confirmedBy">;
export type Payment = z.infer<typeof paymentSchema>;

/* ───────── GASTO (Expense) ───────── */
export const expenseSchema = z.object({
  id: z.string().min(1),
  projectId: z.string().optional().nullable(),
  supplier: z.string().min(1).max(200),
  concept: z.string().min(1).max(400),
  amount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/), // EUR, decimal
  taxRate: z.string().regex(/^\d{1,3}(\.\d{1,2})?$/).default("21"), // %
  date: z.string().datetime(),
  category: z.enum(["materials", "labor", "tools", "transport", "other"]).default("materials"),
  invoice: z.boolean().default(false), // ¿tiene factura de proveedor?
  notes: z.string().max(2000).default(""),
  internalNotes: z.string().max(2000).default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type ExpenseData = Omit<z.infer<typeof expenseSchema>, "id" | "createdAt" | "updatedAt">;
export type Expense = z.infer<typeof expenseSchema>;

/* ───────── PRESUPUESTO (Estimate) ───────── */
export const estimateLineItemSchema = z.object({
  id: z.string().min(1),
  estimateId: z.string().min(1),
  productId: z.string().optional().nullable(),
  variantId: z.string().optional().nullable(),
  concept: z.string().min(1).max(400),
  quantity: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  unit: z.string().max(20).default("un"), // un | m² | m³ | kg | h
  unitPrice: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  discountPercent: z.string().regex(/^\d{1,3}(\.\d{1,2})?$/).default("0"),
  discountAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).optional().nullable(),
  subtotalAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  sequence: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type EstimateLineItemData = Omit<z.infer<typeof estimateLineItemSchema>, "id" | "createdAt" | "updatedAt">;
export type EstimateLineItem = z.infer<typeof estimateLineItemSchema>;

export const estimateSchema = z.object({
  id: z.string().min(1),
  customerId: z.string().min(1),
  estimateNumber: z.string().min(1).max(20).regex(/^[A-Z0-9\-]+$/),
  lineItems: z.array(estimateLineItemSchema).default([]),
  subtotalAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  discountAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  discountPercent: z.string().regex(/^\d{1,3}(\.\d{1,2})?$/).default("0"),
  taxableAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  taxRate: z.string().regex(/^\d{1,3}(\.\d{1,2})?$/).default("21"),
  taxAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  totalAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).default("0"),
  estimatedCost: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).optional().nullable(),
  marginPercent: z.string().regex(/^\d{1,3}(\.\d{1,2})?$/).optional().nullable(),
  marginAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).optional().nullable(),
  status: z.enum(["draft", "sent", "accepted", "rejected", "expired", "converted_to_job", "converted_to_invoice"]).default("draft"),
  validUntil: z.string().datetime().optional().nullable(),
  sentAt: z.string().datetime().optional().nullable(),
  acceptedAt: z.string().datetime().optional().nullable(),
  source: z.enum(["manual", "web_product", "web_request"]).default("manual"),
  sourcePage: z.string().max(400).optional(),
  customNotes: z.string().max(2000).default(""),
  internalNotes: z.string().max(2000).default(""),
  projectId: z.string().optional().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type EstimateData = Omit<z.infer<typeof estimateSchema>, "id" | "createdAt" | "updatedAt" | "lineItems">;
export type Estimate = z.infer<typeof estimateSchema>

/* ───────── MÉTRICAS DE DASHBOARD ───────── */
export const dashboardMetricsSchema = z.object({
  totalRevenue: z.string(), // suma de invoices pagadas (decimal)
  outstandingPayments: z.string(), // suma de invoices pending/overdue
  totalExpenses: z.string(), // suma de expenses
  profit: z.string(), // revenue - expenses
  profitMargin: z.string(), // % (profit / revenue)
  activeProjects: z.number(),
  completedProjects: z.number(),
  totalCustomers: z.number(),
  newCustomersThisMonth: z.number(),
  pendingEstimates: z.number(),
  averageProjectBudget: z.string(),
  overallHealthScore: z.number(), // 0-100 (pagos a tiempo, etc.)
});
export type DashboardMetrics = z.infer<typeof dashboardMetricsSchema>;
