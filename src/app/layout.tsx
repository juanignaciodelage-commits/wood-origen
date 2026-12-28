import type { Metadata } from "next";
import { Inter, Manrope, Newsreader } from "next/font/google";
import "@/ui/theme/primitives.css";
import "@/ui/theme/semantic.css";
import "@/ui/theme/components.css";
import "@/ui/theme/themes.css";
import "@/ui/theme/base.css";
import { SITE_URL } from "@/lib/site";

const heading = Newsreader({ subsets: ["latin"], variable: "--font-heading-loaded", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body-loaded", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope-loaded", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Wood Origen", template: "%s · Wood Origen" },
  description: "Madera para exteriores e interiores.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Cambia data-theme ("wood" | "forest") para cambiar la marca completa de la web pública.
  return (
    <html lang="es" data-theme="wood" className={`${heading.variable} ${body.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
