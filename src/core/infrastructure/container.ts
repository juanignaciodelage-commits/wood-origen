import path from "node:path";
import { randomBytes } from "node:crypto";
// Cargar .env y .env.local
if (typeof window === "undefined") {
  require("dotenv").config();
}
import type {
  AuditLog,
  Clock,
  ContentRepository,
  IdGenerator,
  MediaRepository,
  RequestNotifier,
  RequestRepository,
} from "../application/ports";
import type {
  CustomerRepository,
  ProjectRepository,
  InvoiceRepository,
  InvoiceLineItemRepository,
  ExpenseRepository,
  EstimateRepository,
  EstimateLineItemRepository,
  PaymentRepository,
} from "../application/ports/backoffice-ports";
import { ContentAdminService } from "../application/admin/content-admin-service";
import { MediaAdminService } from "../application/admin/media-admin-service";
import { DashboardService, RequestsAdminService } from "../application/admin/requests-admin-service";
import { CatalogAdminService } from "../application/catalog/catalog-admin-service";
import { PublicContentService } from "../application/public/public-content-service";
import { SubmitRequestService } from "../application/requests/submit-request-service";
import { BackofficeService } from "../application/backoffice/backoffice-service";
import { JsonAuditLog, JsonContentRepository, JsonMediaRepository, JsonRequestRepository } from "./persistence/json-repositories";
import {
  JsonCustomerRepository,
  JsonProjectRepository,
  JsonInvoiceRepository,
  JsonInvoiceLineItemRepository,
  JsonExpenseRepository,
  JsonEstimateRepository,
  JsonEstimateLineItemRepository,
  JsonPaymentRepository,
} from "./persistence/backoffice-json-repositories";
import { LocalMediaStorage } from "./storage/local-media-storage";
import { HmacSessionService, InMemoryRateLimiter } from "./security/security";
import { NextCacheInvalidator } from "./next/cache-invalidator";
import { PurchasingAdminService } from "../application/purchasing/purchasing-admin-service";
import { SupplierSyncService } from "../application/purchasing/sync-service";
import { MasterImportService } from "../application/purchasing/master-import-service";
import { MaterialBridgeService } from "../application/purchasing/material-bridge-service";
import { SupplierOnboardingService } from "../application/purchasing/supplier-onboarding-service";
import type { CanonicalMaterialRepository, PriceHistoryRepository, SupplierCategoryRepository, SupplierProductRepository, SupplierRepository, SyncLock, SyncRunRepository } from "../application/ports/purchasing-ports";
import { JsonCanonicalMaterialRepository, JsonSupplierCategoryRepository, JsonPriceHistoryRepository, JsonSupplierProductRepository, JsonSupplierRepository, JsonSyncLock, JsonSyncRunRepository } from "./persistence/purchasing-json-repositories";
import { SafeFetcher } from "./suppliers/http/safe-fetcher";
import { adapterKeyForUrl, getAdapter, KNOWN_SUPPLIERS } from "./suppliers/registry";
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
  customer: CustomerRepository;
  project: ProjectRepository;
  invoice: InvoiceRepository;
  invoiceLineItem: InvoiceLineItemRepository;
  expense: ExpenseRepository;
  estimate: EstimateRepository;
  estimateLineItem: EstimateLineItemRepository;
  payment: PaymentRepository;
  suppliers: SupplierRepository;
  supplierProducts: SupplierProductRepository;
  priceHistory: PriceHistoryRepository;
  syncRuns: SyncRunRepository;
  syncLock: SyncLock;
  materials: CanonicalMaterialRepository;
  supplierCategories: SupplierCategoryRepository;
}

/**
 * Selección del adaptador de persistencia:
 *   DATA_PROVIDER=json   (por defecto) → archivos en DATA_DIR, sin base de datos.
 *   DATA_PROVIDER=prisma               → Prisma + DATABASE_URL (ver docs/PRISMA.md).
 */
async function createRepositories(): Promise<Repositories> {
  if (process.env.DATA_PROVIDER === "prisma") {
    const { getPrisma } = await import("./prisma/client");
    const rCommon = await import("./prisma/prisma-repositories");
    const rBackoffice = await import("./prisma/backoffice-prisma-repositories");
    const rPurchasing = await import("./prisma/purchasing-prisma-repositories");
    const db = getPrisma();
    return {
      content: new rCommon.PrismaContentRepository(db),
      media: new rCommon.PrismaMediaRepository(db),
      requests: new rCommon.PrismaRequestRepository(db),
      audit: new rCommon.PrismaAuditLog(db),
      customer: new rBackoffice.PrismaCustomerRepository(db),
      project: new rBackoffice.PrismaProjectRepository(db),
      invoice: new rBackoffice.PrismaInvoiceRepository(db),
      invoiceLineItem: new rBackoffice.PrismaInvoiceLineItemRepository(db),
      expense: new rBackoffice.PrismaExpenseRepository(db),
      estimate: new rBackoffice.PrismaEstimateRepository(db),
      estimateLineItem: new rBackoffice.PrismaEstimateLineItemRepository(db),
      payment: new rBackoffice.PrismaPaymentRepository(db),
      suppliers: new rPurchasing.PrismaSupplierRepository(db),
      supplierProducts: new rPurchasing.PrismaSupplierProductRepository(db),
      priceHistory: new rPurchasing.PrismaPriceHistoryRepository(db),
      syncRuns: new rPurchasing.PrismaSyncRunRepository(db),
      syncLock: new rPurchasing.PrismaSyncLock(db),
      materials: new rPurchasing.PrismaCanonicalMaterialRepository(db),
      supplierCategories: new rPurchasing.PrismaSupplierCategoryRepository(db),
    };
  }
  const dataDir = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR ?? "./data");
  return {
    content: new JsonContentRepository(dataDir),
    media: new JsonMediaRepository(dataDir),
    requests: new JsonRequestRepository(dataDir),
    audit: new JsonAuditLog(dataDir),
    customer: new JsonCustomerRepository(dataDir),
    project: new JsonProjectRepository(dataDir),
    invoice: new JsonInvoiceRepository(dataDir),
    invoiceLineItem: new JsonInvoiceLineItemRepository(dataDir),
    expense: new JsonExpenseRepository(dataDir),
    estimate: new JsonEstimateRepository(dataDir),
    estimateLineItem: new JsonEstimateLineItemRepository(dataDir),
    payment: new JsonPaymentRepository(dataDir),
    suppliers: new JsonSupplierRepository(dataDir),
    supplierProducts: new JsonSupplierProductRepository(dataDir),
    priceHistory: new JsonPriceHistoryRepository(dataDir),
    syncRuns: new JsonSyncRunRepository(dataDir),
    syncLock: new JsonSyncLock(dataDir),
    materials: new JsonCanonicalMaterialRepository(dataDir),
    supplierCategories: new JsonSupplierCategoryRepository(dataDir),
  };
}

async function build() {
  const repos = await createRepositories();
  const { content, media, requests, audit, customer, project, invoice, invoiceLineItem, expense, estimate, estimateLineItem, payment } = repos;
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
  const backoffice = new BackofficeService(customer, project, invoice, invoiceLineItem, expense, estimate, estimateLineItem, payment, audit, systemClock, randomIds);
  const catalogAdmin = new CatalogAdminService(content);
  const contentAdmin = new ContentAdminService(content, media, audit, cache, systemClock, randomIds);
  const purchasing = new PurchasingAdminService(repos.suppliers, repos.supplierProducts, repos.priceHistory, repos.syncRuns, repos.supplierCategories, repos.materials, audit, systemClock, randomIds, KNOWN_SUPPLIERS, adapterKeyForUrl);
  const masterImport = new MasterImportService(repos.suppliers, repos.supplierProducts, repos.priceHistory, audit, systemClock, randomIds);
  const mediaAdmin = new MediaAdminService(media, storage, content, audit, systemClock, randomIds);
  const materialBridge = new MaterialBridgeService(repos.materials, repos.supplierProducts, repos.suppliers, contentAdmin, backoffice, audit, systemClock, {
    fetcherFor: (hosts) => new SafeFetcher({ allowedHosts: hosts, maxBytes: 6_000_000, minIntervalMs: 400 }),
    media: mediaAdmin,
  });
  const supplierOnboarding = new SupplierOnboardingService(purchasing, getAdapter, adapterKeyForUrl, (hosts) => new SafeFetcher({ allowedHosts: hosts }), () => new Date());
  const purchasingSync = new SupplierSyncService(
    repos.suppliers,
    repos.supplierProducts,
    repos.priceHistory,
    repos.syncRuns,
    repos.syncLock,
    repos.supplierCategories,
    getAdapter,
    (supplier) => new SafeFetcher({ allowedHosts: supplier.allowedHosts }),
    systemClock,
    randomIds,
  );

  return {
    session,
    publicContent,
    backoffice,
    catalogAdmin,
    purchasing,
    purchasingSync,
    masterImport,
    materialBridge,
    supplierOnboarding,
    contentAdmin,
    mediaAdmin,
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
