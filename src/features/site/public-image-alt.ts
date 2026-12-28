export function publicImageAlt(alt: string, fallback: string): string {
  return alt.replace(/\s*\((?:borrador|draft)\)/gi, "").trim() || fallback;
}
