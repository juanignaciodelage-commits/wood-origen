import path from "node:path";
import { randomBytes } from "node:crypto";
import type {
  AuditLog,
  Clock,
  ContentRepository,
  IdGenerator,
  MediaRepository,
  RequestNotifier,
  RequestRepository,
} from "../application/ports";
import { ContentAdminService } from "../application/admin/content-admin-service";
import { MediaAdminService } from "../application/admin/media-admin-service";
import { DashboardService, RequestsAdminService } from "../application/admin/requests-admin-service";
import { PublicContentService } from "../application/public/public-content-service";
import { SubmitRequestService } from "../application/requests/submit-request-service";
import { JsonAuditLog, JsonContentRepository, JsonMediaRepository, JsonRequestRepository } from "./persistence/json-repositories";
import { LocalMediaStorage } from "./storage/local-media-storage";
import { HmacSessionService, InMemoryRateLimiter } from "./security/security";
import { NextCacheInvalidator } from "./next/cache-invalidator";
import { seedMockContent } from "./mock/seed"; // MOCK: borrar esta línea y el bloque "MOCK" de abajo

export const systemClock: Clock = { now: () => new Date() };
export const randomIds: IdGenerator = {
  next: (prefix) => `${prefix}_${randomBytes(6).toString("hex")}`,
};

const consoleNotifier: RequestNotifier = {
  async requestReceived(r) {
    console.log(`[notifier] Nueva solicitud ${r.reference} (${r.type}) de ${r.contact.email}`);
  },
};

interface Repositories {
  content: ContentRepository;
  media: MediaRepository;
  requests: RequestRepository;
  audit: AuditLog;
}

/**
 * Selección del adaptador de persistencia:
 *   DATA_PROVIDER=json   (por defecto) → archivos en DATA_DIR, sin base de datos.
 *   DATA_PROVIDER=prisma               → Prisma + DATABASE_URL (ver docs/PRISMA.md).
 */
async function createRepositories(): Promise<Repositories> {
  if (process.env.DATA_PROVIDER === "prisma") {
    const { getPrisma } = await import("./prisma/client");
    const r = await import("./prisma/prisma-repositories");
    const db = getPrisma();
    return {
      content: new r.PrismaContentRepository(db),
      media: new r.PrismaMediaRepository(db),
      requests: new r.PrismaRequestRepository(db),
      audit: new r.PrismaAuditLog(db),
    };
  }
  const dataDir = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR ?? "./data");
  return {
    content: new JsonContentRepository(dataDir),
    media: new JsonMediaRepository(dataDir),
    requests: new JsonRequestRepository(dataDir),
    audit: new JsonAuditLog(dataDir),
  };
}

async function build() {
  const { content, media, requests, audit } = await createRepositories();
  const storage = new LocalMediaStorage(path.resolve(/* turbopackIgnore: true */ process.env.UPLOADS_DIR ?? path.join(process.env.DATA_DIR ?? "./data", "uploads")));
  const cache = new NextCacheInvalidator();
  const limiter = new InMemoryRateLimiter();

  const insecureProd = process.env.NODE_ENV === "production" && (!process.env.SESSION_SECRET || !process.env.ADMIN_PASSWORD);
  if (insecureProd) console.warn("[auth] Falta SESSION_SECRET o ADMIN_PASSWORD: el acceso al admin queda deshabilitado.");
  const secret = insecureProd ? randomBytes(32).toString("hex") : (process.env.SESSION_SECRET ?? "dev-only-secret-change-me-dev-only-secret");
  const session = new HmacSessionService(
    {
      email: process.env.ADMIN_EMAIL ?? "admin@woodorigen.local",
      password: insecureProd ? randomBytes(24).toString("hex") : (process.env.ADMIN_PASSWORD ?? "admin1234"),
    },
    secret,
  );

  // MOCK: datos de demostración. Desactivables con USE_MOCK_DATA=false o borrando este bloque.
  if (process.env.USE_MOCK_DATA !== "false") await seedMockContent(content);

  const publicContent = new PublicContentService(content, media);

  return {
    session,
    publicContent,
    contentAdmin: new ContentAdminService(content, media, audit, cache, systemClock, randomIds),
    mediaAdmin: new MediaAdminService(media, storage, content, audit, systemClock, randomIds),
    requestsAdmin: new RequestsAdminService(requests, audit, systemClock),
    dashboard: new DashboardService(content, requests, audit),
    submitRequest: new SubmitRequestService(requests, publicContent, limiter, consoleNotifier, systemClock, randomIds),
    audit,
  };
}

export type Container = Awaited<ReturnType<typeof build>>;

const globalRef = globalThis as unknown as { __woodOrigen?: Promise<Container> };

/** Composition root: único lugar donde se eligen los adaptadores concretos. */
export function getContainer(): Promise<Container> {
  return (globalRef.__woodOrigen ??= build());
}
