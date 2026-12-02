import { COLLECTION_KEYS, type ContentRecord, type CollectionKey } from "../../domain/content/collections";
import type { ContentRepository, MediaRepository } from "../ports";
import { PublicCatalog, type RecordsByCollection } from "./public-catalog";

/** Caso de uso de lectura pública: carga una instantánea y la proyecta. */
export class PublicContentService {
  constructor(
    private readonly content: ContentRepository,
    private readonly media: MediaRepository,
  ) {}

  async catalog(): Promise<PublicCatalog> {
    const entries = await Promise.all(
      COLLECTION_KEYS.map(async (key) => [key, await this.content.list(key)] as [CollectionKey, ContentRecord[]]),
    );
    const records = Object.fromEntries(entries) as RecordsByCollection;
    const media = new Map((await this.media.list()).map((m) => [m.id, m]));
    return new PublicCatalog(records, media);
  }
}
