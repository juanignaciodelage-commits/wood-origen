/**
 * GET  /api/v1/admin/backoffice/invoices — Listar facturas
 * POST /api/v1/admin/backoffice/invoices — Crear factura
 */

import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { readJson, requireAdmin, respond } from "@/lib/http";
import type { InvoiceData, InvoiceLineItemData } from "@/core/domain/backoffice/entities";

export async function GET(req: NextRequest) {
  return respond(async () => {
    await requireAdmin(req);
    // ListInvoices() no existe. Placeholder.
    return { data: [] };
  });
}

export async function POST(req: NextRequest) {
  return respond(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req)) as { 
      data?: InvoiceData;
      lineItems?: InvoiceLineItemData[];
    };
    if (!body.data) throw new Error("Body.data is required");
    
    const container = await getContainer();
    const invoice = await container.backoffice.createInvoice(
      body.data,
      body.lineItems ?? [],
      actor
    );
    return { data: invoice };
  }, { status: 201 });
}
