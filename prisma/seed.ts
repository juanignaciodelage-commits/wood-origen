/**
 * Carga los datos mock en la base de datos configurada (DATA_PROVIDER=prisma).
 * Uso: npm run db:seed      (MOCK: borrar este archivo junto con src/core/infrastructure/mock)
 */
import { PrismaContentRepository } from "../src/core/infrastructure/prisma/prisma-repositories";
import { getPrisma } from "../src/core/infrastructure/prisma/client";
import { seedMockContent } from "../src/core/infrastructure/mock/seed";

async function main() {
  const db = getPrisma();
  await seedMockContent(new PrismaContentRepository(db));
  console.log("Seed mock completado (si la tabla estaba vacía).");
  await db.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
