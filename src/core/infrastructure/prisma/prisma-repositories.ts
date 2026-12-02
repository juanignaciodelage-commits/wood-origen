import { Prisma, type PrismaClient } from "@prisma/client";
import type {
  AuditEntry,
  AuditLog,
  ContentRepository,
  MediaRepository,
  RequestRepository,
} from "../../application/ports";
import type { CollectionKey, ContentRecord } from "../../domain/content/collections";
import type { MediaAsset } from "../../domain/media";
import type { RequestRecord } from "../../domain/requests";
import { notFound } from "../../domain/shared/errors";

type Json = Prisma.InputJsonValue;
const iso = (d: Date | null) => (d ? d.toISOString() : null);

type ContentRow = Awaited<ReturnType<PrismaClient["contentRecord"]["findFirstOrThrow"]>>;

function toContent(r: ContentRow): ContentRecord {
  return {
    id: r.id,
    collection: r.collection as CollectionKey,
    revision: r.revision,
    status: r.status as ContentRecord["status"],
    draft: r.draft,
    published: r.published,
    publishedRevision: r.publishedRevision,
    publishedVersion: r.publishedVersion,
    publishedAt: iso(r.publishedAt),
    slugHistory: r.slugHistory as string[],
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

function contentData(r: ContentRecord) {
  return {
    collection: r.collection,
    revision: r.revision,
    status: r.status,
    draft: r.draft as Json,
    published: (r.published ?? Prisma.DbNull) as Json | typeof Prisma.DbNull,
    publishedRevision: r.publishedRevision,
    publishedVersion: r.publishedVersion,
    publishedAt: r.publishedAt ? new Date(r.publishedAt) : null,
    slugHistory: r.slugHistory as Json,
    createdAt: new Date(r.createdAt),
    updatedAt: new Date(r.updatedAt),
  };
}

export class PrismaContentRepository implements ContentRepository {
  constructor(private readonly db: PrismaClient) {}

  async isEmpty() {
    return (await this.db.contentRecord.count()) === 0;
  }

  async list(collection: CollectionKey) {
    return (await this.db.contentRecord.findMany({ where: { collection } })).map(toContent);
  }

  async get(collection: CollectionKey, id: string) {
    const row = await this.db.contentRecord.findFirst({ where: { id, collection } });
    return row ? toContent(row) : null;
  }

  /** Transacción interactiva: lectura + escritura atómicas por registro. */
  update(collection: CollectionKey, id: string, fn: (current: ContentRecord | null) => ContentRecord) {
    return this.db.$transaction(async (tx) => {
      const row = await tx.contentRecord.findFirst({ where: { id, collection } });
      const next = fn(row ? toContent(row) : null);
      const data = contentData(next);
      const saved = await tx.contentRecord.upsert({
        where: { id },
        create: { id, ...data },
        update: data,
      });
      return toContent(saved);
    });
  }
}

type RequestRow = Awaited<ReturnType<PrismaClient["requestRecord"]["findFirstOrThrow"]>>;

function toRequest(r: RequestRow): RequestRecord {
  return {
    id: r.id,
    reference: r.reference,
    type: r.type as RequestRecord["type"],
    status: r.status as RequestRecord["status"],
    contact: r.contact as RequestRecord["contact"],
    message: r.message,
    productId: r.productId,
    variantId: r.variantId,
    serviceId: r.serviceId,
    quantity: r.quantity as RequestRecord["quantity"],
    measures: r.measures as RequestRecord["measures"],
    sourcePage: r.sourcePage,
    desiredDate: r.desiredDate,
    context: r.context as RequestRecord["context"],
    estimate: r.estimate as RequestRecord["estimate"],
    privacy: r.privacy as RequestRecord["privacy"],
    idempotencyKey: r.idempotencyKey,
    internalNotes: r.internalNotes,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export class PrismaRequestRepository implements RequestRepository {
  constructor(private readonly db: PrismaClient) {}

  async list() {
    return (await this.db.requestRecord.findMany({ orderBy: { createdAt: "desc" } })).map(toRequest);
  }

  async get(id: string) {
    const row = await this.db.requestRecord.findUnique({ where: { id } });
    return row ? toRequest(row) : null;
  }

  async findByIdempotencyKey(key: string) {
    const row = await this.db.requestRecord.findUnique({ where: { idempotencyKey: key } });
    return row ? toRequest(row) : null;
  }

  insertOnce(build: (sequence: number) => RequestRecord) {
    return this.db.$transaction(async (tx) => {
      const counter = await tx.counter.upsert({
        where: { key: "request" },
        create: { key: "request", value: 1 },
        update: { value: { increment: 1 } },
      });
      const record = build(counter.value);
      const existing = await tx.requestRecord.findUnique({ where: { idempotencyKey: record.idempotencyKey } });
      if (existing) return { record: toRequest(existing), created: false };
      const row = await tx.requestRecord.create({
        data: {
          id: record.id,
          sequence: counter.value,
          reference: record.reference,
          type: record.type,
          status: record.status,
          idempotencyKey: record.idempotencyKey,
          contact: record.contact,
          message: record.message,
          productId: record.productId,
          variantId: record.variantId,
          serviceId: record.serviceId,
          quantity: (record.quantity ?? undefined) as Json | undefined,
          measures: record.measures,
          sourcePage: record.sourcePage,
          desiredDate: record.desiredDate,
          context: record.context as Json,
          estimate: (record.estimate ?? undefined) as Json | undefined,
          privacy: record.privacy,
          internalNotes: record.internalNotes,
          createdAt: new Date(record.createdAt),
          updatedAt: new Date(record.updatedAt),
        },
      });
      return { record: toRequest(row), created: true };
    });
  }

  update(id: string, fn: (current: RequestRecord) => RequestRecord) {
    return this.db.$transaction(async (tx) => {
      const row = await tx.requestRecord.findUnique({ where: { id } });
      if (!row) throw notFound("Solicitud");
      const next = fn(toRequest(row));
      const saved = await tx.requestRecord.update({
        where: { id },
        data: { status: next.status, internalNotes: next.internalNotes, updatedAt: new Date(next.updatedAt) },
      });
      return toRequest(saved);
    });
  }
}

type MediaRow = Awaited<ReturnType<PrismaClient["mediaAsset"]["findFirstOrThrow"]>>;
const toMedia = (m: MediaRow): MediaAsset => ({ ...m, createdAt: m.createdAt.toISOString() });

export class PrismaMediaRepository implements MediaRepository {
  constructor(private readonly db: PrismaClient) {}

  async list() {
    return (await this.db.mediaAsset.findMany({ orderBy: { createdAt: "desc" } })).map(toMedia);
  }

  async get(id: string) {
    const row = await this.db.mediaAsset.findUnique({ where: { id } });
    return row ? toMedia(row) : null;
  }

  async add(asset: MediaAsset) {
    await this.db.mediaAsset.create({ data: { ...asset, createdAt: new Date(asset.createdAt) } });
  }

  async update(id: string, fn: (current: MediaAsset) => MediaAsset) {
    const current = await this.get(id);
    if (!current) throw notFound("Imagen");
    const next = fn(current);
    return toMedia(await this.db.mediaAsset.update({ where: { id }, data: { alt: next.alt } }));
  }

  async remove(id: string) {
    await this.db.mediaAsset.delete({ where: { id } });
  }
}

export class PrismaAuditLog implements AuditLog {
  constructor(private readonly db: PrismaClient) {}

  async append(e: AuditEntry) {
    await this.db.auditEntry.create({
      data: { at: new Date(e.at), actor: e.actor, action: e.action, collection: e.collection, targetId: e.targetId, detail: e.detail },
    });
  }

  async recent(limit: number): Promise<AuditEntry[]> {
    const rows = await this.db.auditEntry.findMany({ orderBy: { at: "desc" }, take: limit });
    return rows.map((r) => ({
      at: r.at.toISOString(),
      actor: r.actor,
      action: r.action,
      collection: r.collection ?? undefined,
      targetId: r.targetId ?? undefined,
      detail: r.detail ?? undefined,
    }));
  }
}
