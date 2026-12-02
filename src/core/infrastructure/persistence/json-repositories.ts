import path from "node:path";
import type { CollectionKey, ContentRecord } from "../../domain/content/collections";
import { COLLECTION_KEYS } from "../../domain/content/collections";
import type { MediaAsset } from "../../domain/media";
import type { RequestRecord } from "../../domain/requests";
import type { AuditEntry, AuditLog, ContentRepository, MediaRepository, RequestRepository } from "../../application/ports";
import { notFound } from "../../domain/shared/errors";
import { JsonFile } from "./json-file";

export class JsonContentRepository implements ContentRepository {
  private readonly files = {} as Record<CollectionKey, JsonFile<Record<string, ContentRecord>>>;

  constructor(dataDir: string) {
    for (const key of COLLECTION_KEYS) {
      this.files[key] = new JsonFile(path.join(dataDir, "content", `${key}.json`), () => ({}));
    }
  }

  async list(collection: CollectionKey) {
    return Object.values(await this.files[collection].read());
  }

  async get(collection: CollectionKey, id: string) {
    return (await this.files[collection].read())[id] ?? null;
  }

  update(collection: CollectionKey, id: string, fn: (current: ContentRecord | null) => ContentRecord) {
    return this.files[collection].transaction((all) => {
      const next = fn(all[id] ?? null);
      return { next: { ...all, [id]: next }, result: next };
    });
  }

  async isEmpty() {
    return !(await this.files.company.exists());
  }
}

interface RequestStore {
  sequence: number;
  items: RequestRecord[];
}

export class JsonRequestRepository implements RequestRepository {
  private readonly file: JsonFile<RequestStore>;

  constructor(dataDir: string) {
    this.file = new JsonFile(path.join(dataDir, "requests.json"), () => ({ sequence: 0, items: [] }));
  }

  async list() {
    return (await this.file.read()).items;
  }

  async get(id: string) {
    return (await this.file.read()).items.find((r) => r.id === id) ?? null;
  }

  async findByIdempotencyKey(key: string) {
    return (await this.file.read()).items.find((r) => r.idempotencyKey === key) ?? null;
  }

  insertOnce(build: (sequence: number) => RequestRecord) {
    return this.file.transaction((store) => {
      const probe = build(store.sequence + 1);
      const existing = store.items.find((r) => r.idempotencyKey === probe.idempotencyKey);
      if (existing) return { next: store, result: { record: existing, created: false } };
      return {
        next: { sequence: store.sequence + 1, items: [...store.items, probe] },
        result: { record: probe, created: true },
      };
    });
  }

  update(id: string, fn: (current: RequestRecord) => RequestRecord) {
    return this.file.transaction((store) => {
      const current = store.items.find((r) => r.id === id);
      if (!current) throw notFound("Solicitud");
      const next = fn(current);
      return { next: { ...store, items: store.items.map((r) => (r.id === id ? next : r)) }, result: next };
    });
  }
}

export class JsonMediaRepository implements MediaRepository {
  private readonly file: JsonFile<MediaAsset[]>;

  constructor(dataDir: string) {
    this.file = new JsonFile(path.join(dataDir, "media.json"), () => []);
  }

  list() {
    return this.file.read();
  }

  async get(id: string) {
    return (await this.file.read()).find((m) => m.id === id) ?? null;
  }

  add(asset: MediaAsset) {
    return this.file.transaction((all) => ({ next: [...all, asset], result: undefined }));
  }

  update(id: string, fn: (current: MediaAsset) => MediaAsset) {
    return this.file.transaction((all) => {
      const current = all.find((m) => m.id === id);
      if (!current) throw notFound("Imagen");
      const next = fn(current);
      return { next: all.map((m) => (m.id === id ? next : m)), result: next };
    });
  }

  remove(id: string) {
    return this.file.transaction((all) => ({ next: all.filter((m) => m.id !== id), result: undefined }));
  }
}

export class JsonAuditLog implements AuditLog {
  private readonly file: JsonFile<AuditEntry[]>;

  constructor(dataDir: string) {
    this.file = new JsonFile(path.join(dataDir, "audit.json"), () => []);
  }

  append(entry: AuditEntry) {
    return this.file.transaction((all) => ({ next: [...all, entry].slice(-500), result: undefined }));
  }

  async recent(limit: number) {
    return (await this.file.read()).slice(-limit).reverse();
  }
}
