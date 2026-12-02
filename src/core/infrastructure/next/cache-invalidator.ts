import { revalidatePath } from "next/cache";
import type { CacheInvalidator } from "../../application/ports";

/** Invalida las páginas públicas renderizadas/cacheadas por Next.js. */
export class NextCacheInvalidator implements CacheInvalidator {
  async invalidatePublicContent() {
    revalidatePath("/", "layout");
  }
}

export class NoopCacheInvalidator implements CacheInvalidator {
  async invalidatePublicContent() {}
}
