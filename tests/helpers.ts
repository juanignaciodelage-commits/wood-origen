import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { AuditLog, ContentRepository, MediaRepository, RequestRepository } from "@/core/application/ports";
import { ContentAdminService } from "@/core/application/admin/content-admin-service";
import { MediaAdminService } from "@/core/application/admin/media-admin-service";
import { PublicContentService } from "@/core/application/public/public-content-service";
import { SubmitRequestService } from "@/core/application/requests/submit-request-service";
import { JsonAuditLog, JsonContentRepository, JsonMediaRepository, JsonRequestRepository } from "@/core/infrastructure/persistence/json-repositories";
import { InMemoryRateLimiter } from "@/core/infrastructure/security/security";
import { LocalMediaStorage } from "@/core/infrastructure/storage/local-media-storage";
import { NoopCacheInvalidator } from "@/core/infrastructure/next/cache-invalidator";
import { randomIds, systemClock } from "@/core/infrastructure/container";
import { seedMockContent } from "@/core/infrastructure/mock/seed"; // MOCK

export async function createTestApp() {
  const dir = mkdtempSync(path.join(tmpdir(), "wood-origen-"));
  let content: ContentRepository;
  let media: MediaRepository;
  let requests: RequestRepository;
  let audit: AuditLog;
  if (process.env.TEST_DB === "prisma" && process.env.DATABASE_URL) {
    // Mismos tests contra el adaptador Prisma: TEST_DB=prisma DATABASE_URL=file:./test.db npm test
    try {
      const { getPrisma } = await import("@/core/infrastructure/prisma/client");
      const p = await import("@/core/infrastructure/prisma/prisma-repositories");
      const db = getPrisma();
      await db.$transaction([
        db.contentRecord.deleteMany(),
        db.requestRecord.deleteMany(),
        db.mediaAsset.deleteMany(),
        db.auditEntry.deleteMany(),
        db.counter.deleteMany(),
      ]);
      content = new p.PrismaContentRepository(db);
      media = new p.PrismaMediaRepository(db);
      requests = new p.PrismaRequestRepository(db);
      audit = new p.PrismaAuditLog(db);
    } catch (e) {
      console.warn("Prisma init failed, falling back to JSON", e);
      content = new JsonContentRepository(dir);
      media = new JsonMediaRepository(dir);
      requests = new JsonRequestRepository(dir);
      audit = new JsonAuditLog(dir);
    }
  } else {
    content = new JsonContentRepository(dir);
    media = new JsonMediaRepository(dir);
    requests = new JsonRequestRepository(dir);
    audit = new JsonAuditLog(dir);
  }
  await seedMockContent(content); // MOCK
  const publicContent = new PublicContentService(content, media);
  const notified: string[] = [];
  return {
    dir,
    notified,
    publicContent,
    admin: new ContentAdminService(content, media, audit, new NoopCacheInvalidator(), systemClock, randomIds),
    media: new MediaAdminService(media, new LocalMediaStorage(path.join(dir, "uploads")), content, audit, systemClock, randomIds),
    submit: new SubmitRequestService(
      requests,
      publicContent,
      new InMemoryRateLimiter(),
      { requestReceived: async (r) => void notified.push(r.reference) },
      systemClock,
      randomIds,
    ),
    requests,
  };
}
