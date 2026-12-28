import type { Metadata } from "next";
import { PergolaStudio } from "@/features/site/PergolaStudio";
export const metadata: Metadata = { title: "Pérgolas de madera a medida", description: "Diseña tu pérgola de madera con Wood Origen. Modelos, dimensiones, cubiertas y asesoramiento en Barcelona y Maresme.", alternates: { canonical: "/pergolas" } };
export default async function PergolasPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const search=await searchParams;
  const raw=typeof search.modelo==="string"?search.modelo:"origen";
  const initialModel=raw==="adosada" ? "adosada" : raw==="modular" ? "modular" : "origen";
  return <PergolaStudio initialModel={initialModel}/>;
}
