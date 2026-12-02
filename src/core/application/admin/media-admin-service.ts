import {
  ALLOWED_IMAGE_MIME,
  EXT_BY_MIME,
  MAX_UPLOAD_BYTES,
  sniffImageMime,
  type MediaAsset,
} from "../../domain/media";
import { AppError, notFound } from "../../domain/shared/errors";
import { COLLECTION_KEYS } from "../../domain/content/collections";
import type { AuditLog, Clock, ContentRepository, IdGenerator, MediaRepository, MediaStorage } from "../ports";

export class MediaAdminService {
  constructor(
    private readonly repo: MediaRepository,
    private readonly storage: MediaStorage,
    private readonly content: ContentRepository,
    private readonly audit: AuditLog,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  list() {
    return this.repo.list().then((all) => all.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }

  async upload(
    file: { bytes: Uint8Array; originalName: string; alt?: string },
    actor: string,
  ): Promise<MediaAsset> {
    if (file.bytes.byteLength === 0) throw new AppError("validation_error", "Archivo vacío");
    if (file.bytes.byteLength > MAX_UPLOAD_BYTES) {
      throw new AppError("payload_too_large", `El archivo supera ${MAX_UPLOAD_BYTES / 1024 / 1024} MB`);
    }
    const mime = sniffImageMime(file.bytes);
    if (!mime || !(ALLOWED_IMAGE_MIME as readonly string[]).includes(mime)) {
      throw new AppError("unsupported_media", "Formato no permitido (usa JPG, PNG, WebP o AVIF)");
    }
    const id = this.ids.next("med");
    const asset: MediaAsset = {
      id,
      filename: `${id}.${EXT_BY_MIME[mime]}`,
      originalName: file.originalName.slice(0, 160),
      mime,
      size: file.bytes.byteLength,
      alt: (file.alt ?? "").slice(0, 200),
      createdAt: this.clock.now().toISOString(),
    };
    await this.storage.put(asset.filename, file.bytes);
    await this.repo.add(asset);
    await this.audit.append({ at: asset.createdAt, actor, action: "media.uploaded", collection: "media", targetId: id });
    return asset;
  }

  async updateAlt(id: string, alt: string, actor: string) {
    const asset = await this.repo.update(id, (m) => ({ ...m, alt: alt.slice(0, 200) }));
    await this.audit.append({ at: this.clock.now().toISOString(), actor, action: "media.updated", collection: "media", targetId: id });
    return asset;
  }

  async remove(id: string, actor: string) {
    const asset = await this.repo.get(id);
    if (!asset) throw notFound("Imagen");
    for (const key of COLLECTION_KEYS) {
      for (const r of await this.content.list(key)) {
        if (JSON.stringify([r.draft, r.published]).includes(`"${id}"`)) {
          throw new AppError("conflict", `La imagen está en uso en "${key}". Quítala antes de borrarla.`);
        }
      }
    }
    await this.repo.remove(id);
    await this.storage.remove(asset.filename);
    await this.audit.append({ at: this.clock.now().toISOString(), actor, action: "media.deleted", collection: "media", targetId: id });
  }

  /** Lectura pública del archivo (ruta /media/[id]). */
  async read(id: string): Promise<{ asset: MediaAsset; bytes: Uint8Array }> {
    const asset = await this.repo.get(id);
    if (!asset) throw notFound("Imagen");
    const bytes = await this.storage.read(asset.filename);
    if (!bytes) throw notFound("Imagen");
    return { asset, bytes };
  }
}
