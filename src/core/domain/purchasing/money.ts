/**
 * Utilidades de dinero para la Central de Compras.
 * Los importes viajan como string decimal (nunca float) y un precio desconocido es null, jamás "0".
 */

/** Acepta "226,40", "1.159,62", "226.4", 226.4… y devuelve "226.40" (mín. 2 decimales, máx. 4) o null. */
export function normalizeMoney(input: unknown): string | null {
  if (input === null || input === undefined) return null;
  let s = typeof input === "number" ? (Number.isFinite(input) ? String(input) : "") : String(input);
  s = s.replace(/[^\d.,-]/g, "").trim();
  if (!s || s === "-" || s.startsWith("-")) return null;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma >= 0 && lastDot >= 0) {
    // El último separador es el decimal; el otro es de miles.
    const decimalSep = lastComma > lastDot ? "," : ".";
    const thousandSep = decimalSep === "," ? "." : ",";
    s = s.split(thousandSep).join("").replace(decimalSep, ".");
  } else if (lastComma >= 0) {
    s = /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, "") : s.replace(",", ".");
  } else if (lastDot >= 0 && /^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, "");
  }
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const [int, frac = ""] = s.split(".");
  const cents = frac.slice(0, 4).replace(/0+$/, "").padEnd(2, "0");
  return `${int.replace(/^0+(?=\d)/, "")}.${cents}`;
}

/** Importe en céntimos redondeado (para comparar sin ruido de decimales extra). */
export function toCentsRounded(value: string | null): number | null {
  if (value === null) return null;
  const [int, frac = ""] = value.split(".");
  const f = (frac + "0000").slice(0, 4);
  return Math.round((Number(int) * 10000 + Number(f)) / 100);
}

/** Dos precios son "iguales" si coinciden al céntimo (los listados publican a veces 4 decimales). */
export function samePrice(a: string | null, b: string | null): boolean {
  return toCentsRounded(a) === toCentsRounded(b);
}
