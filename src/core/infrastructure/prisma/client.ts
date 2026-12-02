import { PrismaClient } from "@prisma/client";

const globalRef = globalThis as unknown as { __prisma?: PrismaClient };

/** Cliente único (evita abrir conexiones nuevas en cada recarga en desarrollo). */
export function getPrisma(): PrismaClient {
  return (globalRef.__prisma ??= new PrismaClient());
}
