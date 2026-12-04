/**
 * Script para registrar archivos de media existentes en la tabla MediaAsset de Prisma
 * y vincularlos a los productos correspondientes.
 */

import path from "node:path";
import { promises as fs } from "node:fs";
import { getPrisma } from "../src/core/infrastructure/prisma/client";

async function main() {
  const uploadsDir = path.resolve(process.cwd(), "data/uploads");
  const db = getPrisma();

  console.log("[registro-media] Iniciando...");
  console.log(`[registro-media] Escaneando: ${uploadsDir}`);

  // Listar archivos en uploads
  const files = await fs.readdir(uploadsDir);
  const mediaFiles = files.filter((f) => /^med_[a-f0-9]+\.(jpg|png|webp|avif)$/i.test(f));

  console.log(`[registro-media] Encontrados ${mediaFiles.length} archivos de media`);

  // Registrar cada archivo en MediaAsset
  const registeredIds: string[] = [];
  for (const filename of mediaFiles) {
    const id = filename.replace(/\.[^.]+$/, "");
    const stat = await fs.stat(path.join(uploadsDir, filename));

    // Verificar si ya existe
    const existing = await db.mediaAsset.findUnique({ where: { id } });
    if (existing) {
      console.log(`  ✓ ${id} ya existe`);
      registeredIds.push(id);
      continue;
    }

    // Crear registro
    await db.mediaAsset.create({
      data: {
        id,
        filename,
        originalName: filename,
        mime: getMimeType(filename),
        size: stat.size,
        alt: "",
        createdAt: new Date(),
      },
    });

    console.log(`  ✓ Registrado: ${id}`);
    registeredIds.push(id);
  }

  console.log(`[registro-media] ${registeredIds.length} archivos registrados`);

  // Vincular imágenes a productos de manera inteligente
  // Por ahora, simplemente asignamos la primera imagen como heroImageId
  // si el producto no tiene imagen.
  const products = await db.contentRecord.findMany({
    where: { collection: "products", status: "published" },
  });

  console.log(`[registro-media] Procesando ${products.length} productos...`);

  let updated = 0;
  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    const draft = product.draft as any;

    // Si ya tiene heroImageId, saltar
    if (draft?.heroImageId) continue;

    // Asignar imagen si está disponible
    if (registeredIds[i % registeredIds.length]) {
      const imageId = registeredIds[i % registeredIds.length];
      await db.contentRecord.update({
        where: { id: product.id },
        data: {
          draft: {
            ...draft,
            heroImageId: imageId,
          },
        },
      });
      console.log(`  ✓ ${draft.name} → ${imageId}`);
      updated++;
    }
  }

  console.log(`[registro-media] ${updated} productos vinculados`);
  console.log("[registro-media] ¡Completado!");
}

function getMimeType(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  const mimes: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    avif: "image/avif",
  };
  return mimes[ext || ""] || "image/jpeg";
}

main().catch((e) => {
  console.error("[registro-media] Error:", e);
  process.exit(1);
});
