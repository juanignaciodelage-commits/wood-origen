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
export const invoiceSchema = z.object({
  id: z.string().min(1),
  customerId: z.string().min(1),
  projectId: z.string().optional().nullable(),
  invoiceNumber: z.string().min(1).max(20),
  amount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/), // EUR, decimal
  taxRate: z.string().regex(/^\d{1,3}(\.\d{1,2})?$/).default("21"), // %
  status: z.enum(["draft", "pending", "paid", "overdue", "cancelled"]).default("pending"),
  dueDate: z.string().datetime(),
  paidDate: z.string().datetime().optional().nullable(),
  paidAmount: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).optional().nullable(),
  paymentMethod: z.string().max(50).optional(), // "transfer", "cash", "check", etc.
  notes: z.string().max(2000).default(""),
  internalNotes: z.string().max(2000).default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type InvoiceData = Omit<z.infer<typeof invoiceSchema>, "id" | "createdAt" | "updatedAt">;
export type Invoice = z.infer<typeof invoiceSchema>;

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
export const estimateSchema = z.object({
  id: z.string().min(1),
  customerId: z.string().min(1),
  productId: z.string().optional().nullable(), // si viene desde web
  variantId: z.string().optional().nullable(),
  quantity: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).optional().nullable(),
  unitPrice: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).optional().nullable(),
  totalPrice: z.string().regex(/^\d{1,9}(\.\d{1,2})?$/).optional().nullable(),
  taxRate: z.string().regex(/^\d{1,3}(\.\d{1,2})?$/).default("21"),
  status: z.enum(["draft", "sent", "accepted", "rejected", "expired"]).default("draft"),
  validUntil: z.string().datetime().optional().nullable(),
  source: z.enum(["web_product", "manual", "request"]).default("manual"),
  sourcePage: z.string().max(400).optional(), // URL de donde se pidió
  customNotes: z.string().max(2000).default(""),
  internalNotes: z.string().max(2000).default(""),
  projectId: z.string().optional().nullable(), // si se acepta y genera proyecto
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type EstimateData = Omit<z.infer<typeof estimateSchema>, "id" | "createdAt" | "updatedAt">;
export type Estimate = z.infer<typeof estimateSchema>;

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
