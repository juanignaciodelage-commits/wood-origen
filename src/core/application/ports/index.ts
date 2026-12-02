import type { CollectionKey, ContentRecord } from "../../domain/content/collections";
import type { MediaAsset } from "../../domain/media";
import type { RequestRecord } from "../../domain/requests";

/** Persistencia de contenido versionado. `update` debe ser atómico por registro. */
export interface ContentRepository {
  /** true si no hay ningún contenido (para decidir si cargar datos mock). */
  isEmpty(): Promise<boolean>;
  list(collection: CollectionKey): Promise<ContentRecord[]>;
  get(collection: CollectionKey, id: string): Promise<ContentRecord | null>;
  update(
    collection: CollectionKey,
    id: string,
    fn: (current: ContentRecord | null) => ContentRecord,
  ): Promise<ContentRecord>;
}

export interface RequestRepository {
  list(): Promise<RequestRecord[]>;
  get(id: string): Promise<RequestRecord | null>;
  findByIdempotencyKey(key: string): Promise<RequestRecord | null>;
  /** Inserta atómicamente; si la clave de idempotencia ya existe devuelve la existente. */
  insertOnce(build: (sequence: number) => RequestRecord): Promise<{ record: RequestRecord; created: boolean }>;
  update(id: string, fn: (current: RequestRecord) => RequestRecord): Promise<RequestRecord>;
}

export interface MediaRepository {
  list(): Promise<MediaAsset[]>;
  get(id: string): Promise<MediaAsset | null>;
  add(asset: MediaAsset): Promise<void>;
  update(id: string, fn: (current: MediaAsset) => MediaAsset): Promise<MediaAsset>;
  remove(id: string): Promise<void>;
}

/** Bytes de los archivos (disco local, S3, etc.). */
export interface MediaStorage {
  put(filename: string, bytes: Uint8Array): Promise<void>;
  read(filename: string): Promise<Uint8Array | null>;
  remove(filename: string): Promise<void>;
}

export interface AuditEntry {
  at: string;
  actor: string;
  action: string;
  collection?: string;
  targetId?: string;
  detail?: string;
}

export interface AuditLog {
  append(entry: AuditEntry): Promise<void>;
  recent(limit: number): Promise<AuditEntry[]>;
}

/** Invalida cachés de la web pública tras publicar/retirar. */
export interface CacheInvalidator {
  invalidatePublicContent(reason: { collection: string; id: string; event: string }): Promise<void>;
}

export interface RateLimiter {
  /** true si la petición está permitida. */
  hit(key: string, limit: number, windowMs: number): boolean;
}

/** Notificaciones salientes (email, Slack…). Se ejecuta DESPUÉS de guardar la solicitud. */
export interface RequestNotifier {
  requestReceived(request: RequestRecord): Promise<void>;
}

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  next(prefix: string): string;
}

export interface AdminSessionService {
  authenticate(email: string, password: string): Promise<{ token: string; maxAgeSeconds: number } | null>;
  verify(token: string | undefined): { subject: string } | null;
}
