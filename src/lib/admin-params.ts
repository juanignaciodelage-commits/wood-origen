import { notFound } from "@/core/domain/shared/errors";
import { isCollectionKey, type CollectionKey } from "@/core/domain/content/collections";

export function parseCollection(value: string): CollectionKey {
  if (!isCollectionKey(value)) throw notFound("Colección");
  return value;
}
