import type { AdapterContext, SupplierAdapter } from "../../../application/ports/purchasing-ports";
import { detectVirutaliaPage, parseVirutaliaCategory, virutaliaCategoryKey, parseVirutaliaProduct, VIRUTALIA_ADAPTER_VERSION } from "./parser";

export const virutaliaAdapter: SupplierAdapter = {
  key: "virutalia",
  version: VIRUTALIA_ADAPTER_VERSION,
  categoryKey: virutaliaCategoryKey,
  detectKind: (_url, html) => detectVirutaliaPage(html),
  readCategory: (url, html) => parseVirutaliaCategory(html, url),
  readProduct: (url, html, path, ctx: AdapterContext, hint) =>
    parseVirutaliaProduct(html, url, path, { supplier: { id: ctx.supplier.id, name: ctx.supplier.name }, extractedAt: ctx.now().toISOString() }, hint),
};
