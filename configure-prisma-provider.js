#!/usr/bin/env node

/**
 * Script para configurar dinámicamente el provider de Prisma según el entorno.
 * - Carga variables de .env.local (desarrollo)
 * - Modifica prisma/schema.prisma antes de ejecutar comandos Prisma
 * 
 * Uso:
 *   node configure-prisma-provider.js generate
 *   node configure-prisma-provider.js db push
 *   DATABASE_URL=postgresql://... node configure-prisma-provider.js generate
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// === 1. Cargar variables de .env.local si no están ya configuradas ===
const envLocalPath = path.join(__dirname, ".env.local");
if (fs.existsSync(envLocalPath)) {
  const envLocal = fs.readFileSync(envLocalPath, "utf-8");
  envLocal.split("\n").forEach((line) => {
    if (line.trim() && !line.startsWith("#")) {
      const [key, ...valueParts] = line.split("=");
      const trimmedKey = key.trim();
      if (trimmedKey && !process.env[trimmedKey]) {
        // Remover comillas si las hay
        let value = valueParts.join("=").trim();
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        process.env[trimmedKey] = value;
      }
    }
  });
}

// === 2. Detectar provider según DATABASE_URL ===
const DATABASE_URL = process.env.DATABASE_URL || "file:./data/dev.db";
const isPostgreSQL = DATABASE_URL.startsWith("postgresql://") || DATABASE_URL.startsWith("postgres://");
const provider = isPostgreSQL ? "postgresql" : "sqlite";

console.log(`📌 Configurando Prisma para: ${provider}`);
console.log(`📌 DATABASE_URL: ${DATABASE_URL.substring(0, 60)}...`);

// === 3. Actualizar schema.prisma con el provider correcto ===
const SCHEMA_PATH = path.join(__dirname, "prisma", "schema.prisma");
let schema = fs.readFileSync(SCHEMA_PATH, "utf-8");

const newDatasource = `datasource db {
  provider = "${provider}"
  url      = env("DATABASE_URL")
}`;

schema = schema.replace(
  /datasource\s+db\s*{[^}]*}/,
  newDatasource
);

fs.writeFileSync(SCHEMA_PATH, schema, "utf-8");
console.log(`✅ Schema actualizado con provider="${provider}"`);

// === 4. Ejecutar comando Prisma ===
const prismaArgs = process.argv.slice(2).join(" ");
const fullCommand = `npx prisma ${prismaArgs}`;

console.log(`\n▶️  Ejecutando: ${fullCommand}\n`);

try {
  execSync(fullCommand, { 
    stdio: "inherit",
    cwd: __dirname,
    env: process.env  // Pasar todas las variables de entorno cargadas
  });
  console.log(`\n✅ Comando completado`);
  process.exit(0);
} catch (error) {
  console.error(`\n❌ Error ejecutando comando`);
  process.exit(1);
}


