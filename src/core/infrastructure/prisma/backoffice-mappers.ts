/**
 * Mappers de tipos: convierte modelos Prisma a tipos de dominio.
 *
 * Prisma devuelve Date; nuestro dominio espera string ISO.
 */

import type { Customer as PrismaCustomer, Project as PrismaProject, Invoice as PrismaInvoice, Expense as PrismaExpense, Estimate as PrismaEstimate } from "@prisma/client";
import type { Customer, Project, Invoice, Expense, Estimate } from "../../domain/backoffice/entities";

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
    endDate: (p.endDate ? p.endDate.toISOString() : null) as any,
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

export function mapPrismaInvoice(p: PrismaInvoice): Invoice {
  return {
    id: p.id,
    customerId: p.customerId,
    projectId: p.projectId,
    invoiceNumber: p.invoiceNumber,
    amount: p.amount,
    taxRate: p.taxRate,
    status: p.status as any,
    dueDate: p.dueDate.toISOString(),
    paidDate: (p.paidDate ? p.paidDate.toISOString() : null) as any,
    paidAmount: p.paidAmount,
    paymentMethod: p.paymentMethod,
    notes: p.notes,
    internalNotes: p.internalNotes,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  } as Invoice;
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

export function mapPrismaEstimate(p: PrismaEstimate): Estimate {
  return {
    id: p.id,
    customerId: p.customerId,
    productId: p.productId,
    variantId: p.variantId,
    quantity: p.quantity,
    unitPrice: p.unitPrice,
    totalPrice: p.totalPrice,
    taxRate: p.taxRate,
    status: p.status as any,
    validUntil: (p.validUntil ? p.validUntil.toISOString() : null) as any,
    source: p.source as any,
    sourcePage: p.sourcePage,
    customNotes: p.customNotes,
    internalNotes: p.internalNotes,
    projectId: p.projectId,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  } as Estimate;
}
