/**
 * Restricciones de acceso OBSERVADAS en webs concretas. Se usan para avisar al dar de alta un proveedor
 * y para marcar su compatibilidad. No son una lista para "saltarse" nada: al contrario, evitan insistir.
 */
export interface KnownRestriction {
  status: "blocked" | "tariff_only";
  detail: string;
}

const RESTRICTIONS: Record<string, KnownRestriction> = {
  "leroymerlin.es": {
    status: "blocked",
    detail: "Protegida con un sistema anti-bot (CAPTCHA/DataDome): responde 403 a lectores automáticos (comprobado el 2026-12-04). No se intenta eludir. Solicita una tarifa o feed autorizado, o importa su tarifa en Excel/CSV.",
  },
  "bricodepot.es": {
    status: "blocked",
    detail: "Desafío anti-bot («Just a moment…», 403) a lectores automáticos (comprobado el 2026-12-04). No se intenta eludir. Importa su tarifa o solicita un feed autorizado.",
  },
};

export function knownRestrictionFor(host: string): KnownRestriction | null {
  const h = host.toLowerCase().replace(/^www\./, "");
  return RESTRICTIONS[h] ?? null;
}

/** Interpreta el texto libre de «Estado» de una hoja de proveedores del Excel. */
export function restrictionFromStatusText(text: string): KnownRestriction | null {
  const t = text.toLowerCase();
  if (/bloqueo|403|protegid|captcha|no accesible/.test(t)) return { status: "blocked", detail: `Según el Excel maestro: ${text}` };
  return null;
}
