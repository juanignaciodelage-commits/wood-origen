import { z } from "zod";

export const REQUEST_TYPES = ["quote", "sample", "contact"] as const;
export type RequestType = (typeof REQUEST_TYPES)[number];
export const REQUEST_TYPE_LABEL: Record<RequestType, string> = {
  quote: "Presupuesto",
  sample: "Muestra",
  contact: "Contacto",
};

export const REQUEST_STATUSES = ["new", "in_progress", "answered", "closed", "spam"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];
export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  new: "Nueva",
  in_progress: "En curso",
  answered: "Respondida",
  closed: "Cerrada",
  spam: "Spam",
};

export const PRIVACY_POLICY_VERSION = "2026-01";

/** Formulario público: no contiene precios ni totales; el backend los resuelve. */
export const requestInputSchema = z.object({
  type: z.enum(REQUEST_TYPES),
  contact: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(150),
    phone: z.string().trim().max(40).default(""),
  }),
  message: z.string().trim().max(3000).default(""),
  productId: z.string().max(60).nullable().default(null),
  variantId: z.string().max(60).nullable().default(null),
  serviceId: z.string().max(60).nullable().default(null),
  quantity: z
    .object({ value: z.number().positive().max(100000), unit: z.enum(["m2", "ml", "unit", "m3"]) })
    .nullable()
    .default(null),
  measures: z
    .array(
      z.object({
        label: z.string().max(60),
        value: z.number().positive().max(100000),
        unit: z.enum(["m", "cm", "mm", "m2", "m3", "unit"]),
      }),
    )
    .max(10)
    .default([]),
  sourcePage: z.string().max(300).default(""),
  desiredDate: z.string().max(20).nullable().default(null),
  privacyAccepted: z.literal(true, { error: "Debes aceptar la política de privacidad" }),
  idempotencyKey: z.string().min(8).max(100),
  /** Honeypot antispam: debe llegar vacío. */
  website: z.string().max(200).optional(),
});
export type RequestInput = z.infer<typeof requestInputSchema>;

export interface RequestRecord {
  id: string;
  reference: string;
  type: RequestType;
  status: RequestStatus;
  contact: { name: string; email: string; phone: string };
  message: string;
  productId: string | null;
  variantId: string | null;
  serviceId: string | null;
  quantity: RequestInput["quantity"];
  measures: RequestInput["measures"];
  sourcePage: string;
  desiredDate: string | null;
  /** Instantánea del contexto comercial en el momento del envío. */
  context: {
    productName?: string;
    variantName?: string;
    serviceName?: string;
    publishedVersions: Record<string, number>;
  };
  /** Estimación calculada por el backend (nunca por el navegador). */
  estimate: EstimateResult | null;
  privacy: { acceptedAt: string; policyVersion: string };
  idempotencyKey: string;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface EstimateResult {
  serviceId: string;
  quantity: number;
  unit: string;
  /** Decimal como string. `null` cuando requiere presupuesto. */
  amount: string | null;
  currency: "EUR";
  indicative: true;
  requiresQuote: boolean;
  appliedMinimum: boolean;
  summary: string;
  disclaimer: string;
  priceVersion: number;
  taxIncluded: boolean | null;
}
