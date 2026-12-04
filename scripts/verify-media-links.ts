/**
 * Verificar si las imágenes fueron vinculadas correctamente
 */
import { getPrisma } from "../src/core/infrastructure/prisma/client";

async function main() {
  const db = getPrisma();

  console.log("[verificación] Productos con heroImageId:");
  const products = await db.contentRecord.findMany({
    where: { collection: "products" },
  });

  for (const p of products) {
    const draft = p.draft as any;
    if (draft.heroImageId) {
      console.log(`  ✓ ${draft.name}: ${draft.heroImageId}`);
    }
  }

  console.log(
    `\n[verificación] Total: ${products.filter((p) => (p.draft as any).heroImageId).length}/${products.length}`
  );
}

main().catch((e) => {
  console.error("[verificación] Error:", e);
  process.exit(1);
});
