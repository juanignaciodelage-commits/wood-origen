/**
 * POST /api/v1/admin/catalog/import
 * Importa productos desde JSON.
 * Requiere autenticación.
 * Por defecto en modo dry-run (validación sin guardar).
 */

import { getContainer } from "@/core/infrastructure/container";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/core/infrastructure/security/auth";

export async function POST(req: NextRequest) {
  try {
    // Verificar autenticación
    const user = requireAdmin(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const container = await getContainer();
    const body = await req.json();

    const { products, dryRun = true, mode = "upsert" } = body;

    if (!products || typeof products !== "object") {
      return NextResponse.json(
        { error: "Invalid products object" },
        { status: 400 },
      );
    }

    const report = await container.catalogAdmin.importProducts(products, {
      dryRun,
      mode,
    });

    return NextResponse.json(report, { status: 200 });
  } catch (error) {
    console.error("Error en POST /api/v1/admin/catalog/import:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
