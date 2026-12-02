/**
 * Referencia tipada de los tokens para usar en TS/inline styles.
 * La fuente de verdad son los archivos CSS de ./theme; aquí solo se mapean a var().
 */
const v = (name: string) => `var(--${name})` as const;

export const tokens = {
  color: {
    bg: v("color-bg"),
    surface: v("color-surface"),
    surfaceAlt: v("color-surface-alt"),
    border: v("color-border"),
    text: v("color-text"),
    textMuted: v("color-text-muted"),
    brand: v("color-brand"),
    accent: v("color-accent"),
    danger: v("color-danger"),
  },
  space: { 1: v("space-1"), 2: v("space-2"), 3: v("space-3"), 4: v("space-4"), 5: v("space-5"), 6: v("space-6"), 7: v("space-7") },
  radius: { sm: v("radius-sm"), md: v("radius-md"), lg: v("radius-lg"), pill: v("radius-pill") },
  font: { heading: v("font-heading"), body: v("font-body") },
} as const;

export type ThemeName = "wood" | "forest" | "admin";
