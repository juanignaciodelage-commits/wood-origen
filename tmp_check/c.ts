import { getContainer } from "../src/core/infrastructure/container";
(async () => {
  const c = await getContainer();
  console.log(typeof c.materialBridge.sendOffersToProducts, typeof (c.contentAdmin as any).findDrafts);
  const list = await c.purchasing.listProducts({ pageSize: 2 } as any);
  console.log(list.items.map((i: any) => i.id));
  const found = await (c.contentAdmin as any).findDrafts("products", (d: any) => d.internal?.supplierUrl === "x");
  console.log("found", found.length);
  process.exit(0);
})().catch((e) => { console.error("ERR", e); process.exit(1); });
