import {
  COLLECTIONS,
  COLLECTION_KEYS,
  COMPANY_ID,
  type CollectionKey,
  type ContentRecord,
} from "../../domain/content/collections";
import { AppError, notFound, validation } from "../../domain/shared/errors";
import { formatPrice } from "../../domain/shared/price";
import type { AuditLog, CacheInvalidator, Clock, ContentRepository, IdGenerator, MediaRepository } from "../ports";

export interface RecordSummary {
  id: string;
  title: string;
  slug: string | null;
  status: ContentRecord["status"];
  revision: number;
  publishedVersion: number;
  hasUnpublishedChanges: boolean;
  updatedAt: string;
  publishedAt: string | null;
  heroImageId?: string;
  categoryId?: string;
  familyId?: string;
  /** Solo productos: precio público tal como se mostraría («Consultar» si no hay). */
  priceLabel?: string;
}

export type ContentAction = "publish" | "unpublish" | "archive" | "restore" | "validate";

export class ContentAdminService {
  constructor(
    private readonly repo: ContentRepository,
    private readonly media: MediaRepository,
    private readonly audit: AuditLog,
    private readonly cache: CacheInvalidator,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  private def(collection: CollectionKey) {
    return COLLECTIONS[collection];
  }

  summarize(r: ContentRecord): RecordSummary {
    const def = this.def(r.collection);
    const draft = r.draft as any;
    return {
      id: r.id,
      title: def.titleOf(r.draft),
      slug: def.slugOf ? def.slugOf(r.draft) : null,
      status: r.status,
      revision: r.revision,
      publishedVersion: r.publishedVersion,
      hasUnpublishedChanges: r.status === "published" && r.publishedRevision !== r.revision,
      updatedAt: r.updatedAt,
      publishedAt: r.publishedAt,
      heroImageId: draft.heroImageId || draft.imageId,
      categoryId: draft.categoryId,
      familyId: draft.familyId,
      priceLabel: r.collection === "products" ? formatPrice(draft.price) : undefined,
    };
  }

  async list(collection: CollectionKey): Promise<RecordSummary[]> {
    const records = await this.repo.list(collection);
    return records.map((r) => this.summarize(r)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  /** Registros no archivados de una colección cuyo borrador cumple la condición (uso interno del admin). */
  async findDrafts(collection: CollectionKey, match: (draft: any) => boolean): Promise<(ContentRecord & { draft: Record<string, unknown> })[]> {
    return (await this.repo.list(collection)).filter((r) => r.status !== "archived" && match(r.draft)) as (ContentRecord & { draft: Record<string, unknown> })[];
  }

  async get(collection: CollectionKey, id: string): Promise<ContentRecord> {
    const record = await this.repo.get(collection, id);
    if (!record) throw notFound("Registro");
    return record;
  }

  private parse(collection: CollectionKey, input: unknown) {
    const result = this.def(collection).schema.safeParse(input);
    if (!result.success) {
      throw validation(
        "Contenido inválido",
        result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      );
    }
    return result.data;
  }

  private async assertSlugFree(collection: CollectionKey, slug: string, selfId: string | null) {
    const def = this.def(collection);
    if (!def.slugOf) return;
    const records = await this.repo.list(collection);
    const clash = records.find(
      (r) =>
        r.id !== selfId &&
        (def.slugOf!(r.draft) === slug ||
          (r.published !== null && def.slugOf!(r.published) === slug) ||
          r.slugHistory.includes(slug)),
    );
    if (clash) throw new AppError("conflict", `El slug "${slug}" ya está en uso`);
  }

  async create(collection: CollectionKey, input: unknown, actor: string): Promise<ContentRecord> {
    const def = this.def(collection);
    if (def.singleton && (await this.repo.get(collection, COMPANY_ID))) {
      throw new AppError("conflict", "Este contenido es único y ya existe");
    }
    const draft = this.parse(collection, input);
    if (def.slugOf) await this.assertSlugFree(collection, def.slugOf(draft), null);
    const now = this.clock.now().toISOString();
    const id = def.singleton ? COMPANY_ID : this.ids.next(def.idPrefix);
    const record = await this.repo.update(collection, id, () => ({
      id,
      collection,
      revision: 1,
      status: "draft",
      draft,
      published: null,
      publishedRevision: null,
      publishedVersion: 0,
      publishedAt: null,
      slugHistory: [],
      createdAt: now,
      updatedAt: now,
    }));
    await this.log(actor, "draft.created", collection, id, def.titleOf(draft));
    return record;
  }

  async saveDraft(
    collection: CollectionKey,
    id: string,
    input: unknown,
    expectedRevision: number,
    actor: string,
  ): Promise<ContentRecord> {
    const def = this.def(collection);
    const draft = this.parse(collection, input);
    if (def.slugOf) await this.assertSlugFree(collection, def.slugOf(draft), id);
    const record = await this.repo.update(collection, id, (current) => {
      if (!current) throw notFound("Registro");
      if (current.status === "archived") throw new AppError("conflict", "Restaura el registro antes de editarlo");
      if (current.revision !== expectedRevision) {
        throw new AppError("revision_conflict", "El registro fue modificado por otra persona. Recarga para ver los cambios.", {
          currentRevision: current.revision,
        });
      }
      return { ...current, draft, revision: current.revision + 1, updatedAt: this.clock.now().toISOString() };
    });
    await this.log(actor, "draft.saved", collection, id, `rev ${record.revision}`);
    return record;
  }

  /** Comprobaciones previas a publicar. Devuelve la lista de problemas (vacía = publicable). */
  async validate(collection: CollectionKey, id: string): Promise<string[]> {
    const record = await this.get(collection, id);
    return this.publishProblems(record);
  }

  private async publishProblems(record: ContentRecord): Promise<string[]> {
    const def = this.def(record.collection);
    const parsed = def.schema.safeParse(record.draft);
    if (!parsed.success) return parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    const data = parsed.data;
    const issues = [...def.publishIssues(data)];

    for (const rel of def.relations(data)) {
      for (const targetId of rel.ids) {
        const target = await this.repo.get(rel.collection, targetId);
        if (!target || target.status !== "published") {
          issues.push(`${rel.label}: "${target ? COLLECTIONS[rel.collection].titleOf(target.draft) : targetId}" no está publicado`);
        }
      }
    }
    const mediaIds = def.mediaIds(data);
    if (mediaIds.length) {
      const existing = new Set((await this.media.list()).map((m) => m.id));
      for (const m of mediaIds) if (!existing.has(m)) issues.push(`Imagen inexistente: ${m}`);
    }
    return issues;
  }

  async publish(collection: CollectionKey, id: string, expectedRevision: number, actor: string): Promise<ContentRecord> {
    const before = await this.get(collection, id);
    if (before.revision !== expectedRevision) {
      throw new AppError("revision_conflict", "El borrador cambió desde que lo revisaste", {
        currentRevision: before.revision,
      });
    }
    const issues = await this.publishProblems(before);
    if (issues.length) throw validation("No se puede publicar", issues.map((message) => ({ path: "", message })));

    const def = this.def(collection);
    const now = this.clock.now().toISOString();
    const published = await this.repo.update(collection, id, (current) => {
      if (!current) throw notFound("Registro");
      if (current.revision !== expectedRevision) throw new AppError("revision_conflict", "El borrador cambió");
      const history = [...current.slugHistory];
      if (def.slugOf && current.published) {
        const previous = def.slugOf(current.published);
        const next = def.slugOf(current.draft);
        if (previous !== next && !history.includes(previous)) history.push(previous);
      }
      return {
        ...current,
        status: "published",
        published: structuredClone(current.draft),
        publishedRevision: current.revision,
        publishedVersion: current.publishedVersion + 1,
        publishedAt: now,
        slugHistory: history,
        updatedAt: now,
      };
    });

    try {
      await this.cache.invalidatePublicContent({ collection, id, event: "content.published" });
    } catch (error) {
      // Una publicación cuya invalidación falla no se da por completada.
      await this.repo.update(collection, id, () => before);
      await this.log(actor, "publish.failed", collection, id, String(error));
      throw new AppError("internal_error", "No se pudo actualizar la caché pública; la publicación se revirtió");
    }
    await this.log(actor, "content.published", collection, id, `v${published.publishedVersion}`);
    return published;
  }

  private async retire(collection: CollectionKey, id: string, to: "draft" | "archived", actor: string, event: string) {
    const current = await this.get(collection, id);
    if (current.status === "published") await this.assertNoRequiredDependents(collection, id);
    const now = this.clock.now().toISOString();
    const record = await this.repo.update(collection, id, (c) => {
      if (!c) throw notFound("Registro");
      return { ...c, status: to, published: null, publishedRevision: null, publishedAt: null, updatedAt: now };
    });
    await this.cache.invalidatePublicContent({ collection, id, event });
    await this.log(actor, event, collection, id);
    return record;
  }

  private async assertNoRequiredDependents(collection: CollectionKey, id: string) {
    for (const key of COLLECTION_KEYS) {
      const def = this.def(key);
      for (const r of await this.repo.list(key)) {
        if (r.status !== "published" || r.published === null) continue;
        const uses = def.relations(r.published).some((rel) => rel.required && rel.collection === collection && rel.ids.includes(id));
        if (uses) {
          throw new AppError("conflict", `No se puede retirar: "${def.titleOf(r.published)}" (publicado) depende de este contenido`);
        }
      }
    }
  }

  unpublish(collection: CollectionKey, id: string, actor: string) {
    if (this.def(collection).singleton) throw new AppError("conflict", "Este contenido no se puede retirar");
    return this.retire(collection, id, "draft", actor, "content.unpublished");
  }

  async archive(collection: CollectionKey, id: string, actor: string) {
    if (this.def(collection).singleton) throw new AppError("conflict", "Este contenido no se puede archivar");
    return this.retire(collection, id, "archived", actor, "content.archived");
  }

  async restore(collection: CollectionKey, id: string, actor: string) {
    const record = await this.repo.update(collection, id, (c) => {
      if (!c) throw notFound("Registro");
      if (c.status !== "archived") throw new AppError("conflict", "Solo se pueden restaurar registros archivados");
      return { ...c, status: "draft", updatedAt: this.clock.now().toISOString() };
    });
    await this.log(actor, "content.restored", collection, id);
    return record;
  }

  async run(collection: CollectionKey, id: string, action: ContentAction, actor: string, expectedRevision?: number) {
    switch (action) {
      case "publish":
        if (typeof expectedRevision !== "number") throw validation("expectedRevision es obligatorio para publicar");
        return { record: await this.publish(collection, id, expectedRevision, actor) };
      case "unpublish":
        return { record: await this.unpublish(collection, id, actor) };
      case "archive":
        return { record: await this.archive(collection, id, actor) };
      case "restore":
        return { record: await this.restore(collection, id, actor) };
      case "validate":
        return { issues: await this.validate(collection, id) };
    }
  }

  /** Opciones para selectores de relaciones en el CMS. */
  async relationOptions(): Promise<Record<string, { id: string; label: string }[]>> {
    const out: Record<string, { id: string; label: string }[]> = {};
    for (const key of COLLECTION_KEYS) {
      if (key === "company") continue;
      out[key] = (await this.repo.list(key))
        .filter((r) => r.status !== "archived")
        .map((r) => ({ id: r.id, label: `${this.def(key).titleOf(r.draft)}${r.status === "published" ? "" : " (borrador)"}` }));
    }
    return out;
  }

  private log(actor: string, action: string, collection: string, targetId: string, detail?: string) {
    return this.audit.append({ at: this.clock.now().toISOString(), actor, action, collection, targetId, detail });
  }
}

export { COMPANY_ID };
