import type { Metadata } from "next";
import { PergolaStudio } from "@/features/site/PergolaStudio";
export const metadata: Metadata = { title: "Pérgolas de madera a medida", description: "Diseña tu pérgola de madera con Wood Origen. Modelos, dimensiones, cubiertas y asesoramiento en Barcelona y Maresme.", alternates: { canonical: "/pergolas" } };
export default function PergolasPage(){return <PergolaStudio/>;}
