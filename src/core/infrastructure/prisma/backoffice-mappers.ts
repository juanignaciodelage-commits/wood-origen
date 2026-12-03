/**
 * Mappers de tipos: convierte modelos Prisma a tipos de dominio.
 *
 * Prisma devuelve Date; nuestro dominio espera string ISO.
 * Ahora también maneja LineItems para Invoice y Estimate.
 */

import type {
  Customer as PrismaCustomer,
  Project as PrismaProject,
  Invoice as PrismaInvoice,
  InvoiceLineItem as PrismaInvoiceLineItem,
  Expense as PrismaExpense,
  Estimate as PrismaEstimate,
  EstimateLineItem as PrismaEstimateLineItem,
  Payment as PrismaPayment,
} from "@prisma/client";
import type {
  Customer,
  Project,
  Invoice,
  InvoiceLineItem,
  Expense,
  Estimate,
  EstimateLineItem,
  Payment,
} from "../../domain/backoffice/entities";

export function mapPrismaCustomer(p: PrismaCustomer): Customer {
  return {
    id: p.id,
    name: p.name,
    email: p.email,
    phone: p.phone,
    address: p.address,
    city: p.city,
    postalCode: p.postalCode,
    country: p.country,
    taxId: p.taxId,
    notes: p.notes,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export function mapPrismaProject(p: PrismaProject): Project {
  return {
    id: p.id,
    customerId: p.customerId,
    title: p.title,
    description: p.description,
    startDate: p.startDate.toISOString(),
    endDate: p.endDate ? p.endDate.toISOString() : (null as any),
    status: p.status as any,
    budget: p.budget,
    productIds: Array.isArray(p.productIds) ? (p.productIds as string[]) : [],
    estimatedQuantity: p.estimatedQuantity,
    notes: p.notes,
    internalNotes: p.internalNotes,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  } as Project;
}

export function mapPrismaExpense(p: PrismaExpense): Expense {
  return {
    id: p.id,
    projectId: p.projectId,
    supplier: p.supplier,
    concept: p.concept,
    amount: p.amount,
    taxRate: p.taxRate,
    date: p.date.toISOString(),
    category: p.category as any,
    invoice: p.invoice,
    notes: p.notes,
    internalNotes: p.internalNotes,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

// ─────── Invoice con LineItems ───────

export function mapPrismaInvoiceLineItem(p: PrismaInvoiceLineItem): InvoiceLineItem {
  return {
    id: p.id,
    invoiceId: p.invoiceId,
    concept: p.concept,
    quantity: p.quantity,
    unit: p.unit,
    unitPrice: p.unitPrice,
    discountPercent: p.discountPercent,
    subtotalAmount: p.subtotalAmount,
    sequence: p.sequence,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export function mapPrismaInvoice(
  p: PrismaInvoice & { lineItems?: PrismaInvoiceLineItem[] },
): Invoice {
  return {
    id: p.id,
    estimateId: p.estimateId,
    customerId: p.customerId,
    projectId: p.projectId,
    invoiceNumber: p.invoiceNumber,
    lineItems: (p.lineItems || []).map(mapPrismaInvoiceLineItem),
    subtotalAmount: p.subtotalAmount,
    taxRate: p.taxRate,
    taxAmount: p.taxAmount,
    totalAmount: p.totalAmount,
    status: p.status as any,
    issuedAt: p.issuedAt ? p.issuedAt.toISOString() : (null as any),
    dueDate: p.dueDate.toISOString(),
    notes: p.notes,
    internalNotes: p.internalNotes,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  } as Invoice;
}

// ─────── Estimate con LineItems ───────

export function mapPrismaEstimateLineItem(p: PrismaEstimateLineItem): EstimateLineItem {
  return {
    id: p.id,
    estimateId: p.estimateId,
    productId: p.productId,
    variantId: p.variantId,
    concept: p.concept,
    quantity: p.quantity,
    unit: p.unit,
    unitPrice: p.unitPrice,
    discountPercent: p.discountPercent,
    discountAmount: p.discountAmount,
    subtotalAmount: p.subtotalAmount,
    sequence: p.sequence,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export function mapPrismaEstimate(
  p: PrismaEstimate & { lineItems?: PrismaEstimateLineItem[] },
): Estimate {
  return {
    id: p.id,
    customerId: p.customerId,
    estimateNumber: p.estimateNumber,
    lineItems: (p.lineItems || []).map(mapPrismaEstimateLineItem),
    subtotalAmount: p.subtotalAmount,
    discountAmount: p.discountAmount,
    discountPercent: p.discountPercent,
    taxableAmount: p.taxableAmount,
    taxRate: p.taxRate,
    taxAmount: p.taxAmount,
    totalAmount: p.totalAmount,
    estimatedCost: p.estimatedCost,
    marginPercent: p.marginPercent,
    marginAmount: p.marginAmount,
    status: p.status as any,
    validUntil: p.validUntil ? p.validUntil.toISOString() : (null as any),
    sentAt: p.sentAt ? p.sentAt.toISOString() : (null as any),
    acceptedAt: p.acceptedAt ? p.acceptedAt.toISOString() : (null as any),
    source: p.source as any,
    sourcePage: p.sourcePage,
    customNotes: p.customNotes,
    internalNotes: p.internalNotes,
    projectId: p.projectId,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  } as Estimate;
}

// ─────── Payment ───────

export function mapPrismaPayment(p: PrismaPayment): Payment {
  return {
    id: p.id,
    estimateId: p.estimateId,
    projectId: p.projectId,
    invoiceId: p.invoiceId,
    amount: p.amount,
    method: p.method,
    reference: p.reference,
    date: p.date.toISOString(),
    status: p.status as any,
    idempotencyKey: p.idempotencyKey,
    recordedBy: p.recordedBy,
    confirmedAt: p.confirmedAt ? p.confirmedAt.toISOString() : (null as any),
    confirmedBy: p.confirmedBy,
    notes: p.notes,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}
