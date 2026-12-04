/**
 * Importación del Excel maestro desde la terminal (misma lógica que Compras › Proveedores › Excel maestro).
 *
 *   npm run purchasing:import-master -- "C:\ruta\WOOD_ORIGEN_Catalogo_Maestro.xlsm"            (solo VISTA PREVIA)
 *   npm run purchasing:import-master -- "C:\ruta\WOOD_ORIGEN_Catalogo_Maestro.xlsm" --apply    (escribe en la base de datos)
 *   opciones: --captures (incluye «Capturas nuevas») · --map=slug-del-excel:id-proveedor (repetible; id o "new")
 *
 * Sin --apply no se escribe nada. Usa la base de datos configurada en .env (DATA_PROVIDER / DATABASE_URL).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { getContainer } from "../src/core/infrastructure/container";
import { readWorkbook } from "../src/core/infrastructure/suppliers/tariff-file";

async function main() {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith("--"));
  if (!file) {
    console.error('Uso: npm run purchasing:import-master -- "<archivo.xlsm|xlsx>" [--apply] [--captures] [--map=slug:id]');
    process.exitCode = 1;
    return;
  }
  const apply = args.includes("--apply");
  const supplierMap = Object.fromEntries(args.filter((a) => a.startsWith("--map=")).map((a) => a.slice(6).split(/:(.+)/).slice(0, 2) as [string, string]));
  const buf = readFileSync(file);
  const sheets = await readWorkbook(path.basename(file), buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
  const { masterImport, purchasing } = await getContainer();
  await purchasing.ensureRegistered();
  const r = await masterImport.run(sheets, path.basename(file), { dryRun: !apply, includeCaptures: args.includes("--captures"), supplierMap }, "cli");

  console.log(apply ? "== IMPORTACIÓN APLICADA ==" : "== VISTA PREVIA (no se ha escrito nada) ==");
  for (const s of r.sheets) console.log(`  hoja «${s.sheet}»: ${s.role} (${s.rows} filas)`);
  console.log("  ofertas:", JSON.stringify(r.offers));
  for (const s of r.suppliers) console.log(`  ${s.name}: ${s.offers} del Excel → ${s.matchedName ?? "(proveedor nuevo, pausado)"} [${s.matchedBy}] · ya tenía ${s.existingOffers} · enriquecidos ${s.enriched} · acceso ${s.compatibility}`);
  for (const w of r.warnings) console.log(`  ⚠ ${w}`);
  for (const x of r.rejected.slice(0, 20)) console.log(`  ✗ ${x.sheet} fila ${x.row}: ${x.error}`);
  for (const d of r.possibleDuplicates.slice(0, 20)) console.log(`  ≈ ${d.supplier}: ${d.externalId} comparte referencia ${d.reference} con ${d.sameAs}`);
  if (!apply) console.log("\nPara aplicar: añade --apply");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
