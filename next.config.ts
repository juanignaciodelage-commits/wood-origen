import type { NextConfig } from "next";
import { execSync } from "child_process";

// Ejecutar configure-prisma-provider antes de cualquier comando de Prisma
if (process.env.NEXT_PHASE === "phase-production-build" || process.env.NEXT_PHASE === "phase-development-server") {
  try {
    execSync("node configure-prisma-provider.js generate", { stdio: "inherit" });
  } catch (e) {
    console.error("Failed to configure Prisma provider:", e);
  }
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: { bodySizeLimit: "10mb" },
  },
};

export default nextConfig;
