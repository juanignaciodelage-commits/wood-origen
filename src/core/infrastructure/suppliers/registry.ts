/**
 * Registro de adaptadores y proveedores conocidos.
 * Para incorporar un proveedor con web propia: crear `suppliers/<nombre>/adapter.ts` (interfaz SupplierAdapter),
 * registrarlo en ADAPTERS y, si procede, añadir su definición en KNOWN_SUPPLIERS y su regla en adapterKeyForUrl.
 * Para webs con datos estructurados (schema.org) basta el adaptador "generic": se añaden desde el Admin pegando la URL.
 */
import { AppError } from "../../domain/shared/errors";
import type { SupplierAdapter } from "../../application/ports/purchasing-ports";
import type { SupplierDefinition } from "../../application/purchasing/purchasing-admin-service";
import { genericAdapter } from "./generic/generic-adapter";
import { virutaliaAdapter } from "./virutalia/adapter";

const ADAPTERS: Record<string, SupplierAdapter> = {
  virutalia: virutaliaAdapter,
  generic: genericAdapter,
};

export function getAdapter(key: string): SupplierAdapter {
  const a = ADAPTERS[key];
  if (!a) throw new AppError("validation_error", `Adaptador desconocido: ${key}`);
  return a;
}

export const adapterKeys = () => Object.keys(ADAPTERS);

export function adapterKeyForUrl(url: string): string {
  const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  if (host === "virutalia.com") return "virutalia";
  return "generic";
}

/** Proveedor piloto. La automatización diaria se activa por defecto; todo es editable desde Admin. */
export const KNOWN_SUPPLIERS: SupplierDefinition[] = [
  {
    slug: "virutalia",
    name: "Virutalia",
    baseUrl: "https://virutalia.com/",
    adapterKey: "virutalia",
    allowedHosts: ["virutalia.com", "www.virutalia.com"],
    // Las fotos de producto las sirve el dominio hermano de la misma empresa (Gama Exteriores). Solo se referencian.
    imageHosts: ["gamaexteriores.com"],
    startUrls: ["https://virutalia.com/catalogo/prod/juego-infantil/26"],
    syncFrequency: "daily",
    notes: "Proveedor piloto. Precios publicados con IVA incluido (venta online). Las fotos no están autorizadas para la web de Wood Origen.",
  },
];
