import { getContainer } from "@/core/infrastructure/container";
import type { MediaItem } from "./MediaPicker";

/** Datos comunes que necesitan los editores: biblioteca de imágenes y opciones de relaciones. */
export async function loadEditorData(): Promise<{ media: MediaItem[]; relations: Record<string, { id: string; label: string }[]> }> {
  const c = await getContainer();
  const [media, relations] = await Promise.all([c.mediaAdmin.list(), c.contentAdmin.relationOptions()]);
  return { media: media.map((m) => ({ id: m.id, url: `/media/${m.id}`, alt: m.alt })), relations };
}
