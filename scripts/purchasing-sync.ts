/**
 * Sincronización manual de un proveedor desde la terminal (misma lógica que el botón "Actualizar catálogo").
 *
 *   npm run purchasing:sync -- virutalia
 *   npm run purchasing:sync -- virutalia --only=https://virutalia.com/catalogo/prod/juego-infantil/26
 *   npm run purchasing:sync -- --all        (solo los que tocan por frecuencia)
 *
 * Respeta robots.txt y el límite de peticiones. Si el sitio bloquea, se detiene y lo anota.
 */
import { getContainer } from "../src/core/infrastructure/container";

async function main() {
  const args = process.argv.slice(2);
  const only = args.find((a) => a.startsWith("--only="))?.slice(7);
  const all = args.includes("--all");
  const slug = args.find((a) => !a.startsWith("--"));
  const { purchasing, purchasingSync } = await getContainer();
  await purchasing.ensureRegistered();

  if (all) {
    for (const o of await purchasingSync.runDue({ maxMs: 10 * 60_000 })) console.log(`[compras] ${o.run.supplierId}: ${o.run.status}`, o.run.stats);
    return;
  }
  if (!slug) {
    console.error("Uso: npm run purchasing:sync -- <slug-proveedor> [--only=<url>]  |  --all");
    process.exitCode = 1;
    return;
  }
  const supplier = (await purchasing.listSuppliers()).find((s) => s.slug === slug);
  if (!supplier) {
    console.error(`Proveedor «${slug}» no encontrado. Disponibles: ${(await purchasing.listSuppliers()).map((s) => s.slug).join(", ")}`);
    process.exitCode = 1;
    return;
  }
  for (let i = 0; i < 200; i++) {
    const { run, resumable } = await purchasingSync.run(supplier.id, { trigger: "cli", maxMs: 5 * 60_000, onlyUrls: only ? [only] : undefined, resume: i > 0 || !only });
    console.log(`[compras] ${supplier.name}: ${run.status}`, run.stats);
    for (const inc of run.incidents.slice(-5)) console.log(`  ⚠ ${inc.kind}: ${inc.message}`);
    for (const c of run.changes.filter((c) => c.type === "price_change").slice(0, 10)) console.log(`  € ${c.name}: ${c.from} → ${c.to}`);
    if (!resumable) break;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => process.exit());
