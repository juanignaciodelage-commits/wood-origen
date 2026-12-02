import { PRIVACY_POLICY_VERSION, requestInputSchema, type RequestRecord } from "../../domain/requests";
import { AppError, validation } from "../../domain/shared/errors";
import type { Clock, IdGenerator, RateLimiter, RequestNotifier, RequestRepository } from "../ports";
import type { PublicContentService } from "../public/public-content-service";

export interface RequestConfirmation {
  reference: string;
  status: "received";
  duplicate: boolean;
}

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

export class SubmitRequestService {
  constructor(
    private readonly repo: RequestRepository,
    private readonly publicContent: PublicContentService,
    private readonly limiter: RateLimiter,
    private readonly notifier: RequestNotifier,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  async submit(raw: unknown, clientKey: string, forcedType?: "quote" | "sample" | "contact"): Promise<RequestConfirmation> {
    const parsed = requestInputSchema.safeParse(forcedType && typeof raw === "object" && raw ? { ...raw, type: forcedType } : raw);
    if (!parsed.success) {
      throw validation(
        "Solicitud inválida",
        parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      );
    }
    const input = parsed.data;

    // Honeypot: los bots rellenan el campo oculto; respondemos como si hubiera ido bien.
    if (input.website) return { reference: "WO-PENDING", status: "received", duplicate: false };

    const existing = await this.repo.findByIdempotencyKey(input.idempotencyKey);
    if (existing) return { reference: existing.reference, status: "received", duplicate: true };

    if (!this.limiter.hit(`request:${clientKey}`, MAX_PER_WINDOW, WINDOW_MS)) {
      throw new AppError("rate_limited", "Demasiadas solicitudes. Inténtalo de nuevo en unos minutos.");
    }

    if (input.type === "sample" && !(input.productId && input.variantId)) {
      throw validation("Una solicitud de muestra requiere producto y variante");
    }
    if (input.type === "quote" && !(input.productId || input.serviceId)) {
      throw validation("Una solicitud de presupuesto requiere un producto o servicio");
    }
    if (input.type === "contact" && input.message.length < 5) throw validation("Escribe un mensaje");

    // Los IDs se validan contra la publicación vigente; nunca se aceptan precios del navegador.
    const catalog = await this.publicContent.catalog();
    const context = catalog.requestContext(input);
    let estimate: RequestRecord["estimate"] = null;
    if (input.serviceId && input.quantity) {
      const { item } = catalog.getService(input.serviceId);
      if (item.estimator) estimate = catalog.estimate(input.serviceId, input.quantity.value);
    }

    const now = this.clock.now();
    const { record, created } = await this.repo.insertOnce((sequence) => ({
      id: this.ids.next("req"),
      reference: `WO-${now.getFullYear()}-${String(sequence).padStart(4, "0")}`,
      type: input.type,
      status: "new",
      contact: input.contact,
      message: input.message,
      productId: input.productId,
      variantId: input.variantId,
      serviceId: input.serviceId,
      quantity: input.quantity,
      measures: input.measures,
      sourcePage: input.sourcePage,
      desiredDate: input.desiredDate,
      context,
      estimate,
      privacy: { acceptedAt: now.toISOString(), policyVersion: PRIVACY_POLICY_VERSION },
      idempotencyKey: input.idempotencyKey,
      internalNotes: "",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    }));
    if (created) {
      // Tras guardar; un fallo de notificación no invalida ni duplica la solicitud.
      this.notifier.requestReceived(record).catch((e) => console.error("[notifier]", e));
    }
    return { reference: record.reference, status: "received", duplicate: !created };
  }
}
