/**
 * GET /api/v1/public/catalog/families
 * Lista todas las familias de una categoría.
 * Solo expone datos públicos (published).
 */

import { getContainer } from "@/core/infrastructure/container";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const container = await getContainer();
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("category");

    if (!categoryId) {
      return NextResponse.json({ error: "category parameter required" }, { status: 400 });
    }

    const families = await container.catalogAdmin.listFamilies();

    // Filtrar por categoría y solo publicadas
    const filtered = families.filter((f: any) => f.draft?.categoryId === categoryId && f.status === "published");

    return NextResponse.json({ families: filtered }, { status: 200 });
  } catch (error) {
    console.error("Error en GET /api/v1/public/catalog/families:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
