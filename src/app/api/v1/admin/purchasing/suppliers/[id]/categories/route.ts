import type { NextRequest } from "next/server";
import { getContainer } from "@/core/infrastructure/container";
import { validation } from "@/core/domain/shared/errors";
import { readJson, requireAdmin, respondPrivate } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

/** Árbol de categorías descubiertas (vista previa del catálogo) con totales y estimación. */
export async function GET(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    await requireAdmin(req);
    return { data: await (await getContainer()).purchasing.listCategories((await params).id) };
  });
}

/** Body: { ids: string[], selected: boolean } o { all: boolean }. Seleccionar una rama selecciona sus subcategorías. */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  return respondPrivate(async () => {
    const actor = await requireAdmin(req);
    const body = (await readJson(req)) as { ids?: string[]; selected?: boolean; all?: boolean };
    const { purchasing } = await getContainer();
    const id = (await params).id;
    if (typeof body.all === "boolean") return { data: await purchasing.selectCategories(id, { all: body.all }, actor) };
    if (!Array.isArray(body.ids) || typeof body.selected !== "boolean") throw validation("Indica ids y selected");
    return { data: await purchasing.selectCategories(id, { ids: body.ids.map(String).slice(0, 500), selected: body.selected }, actor) };
  });
}
