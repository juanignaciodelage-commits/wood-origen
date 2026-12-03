# Instrucciones para GitHub Copilot (proyecto Wood Origen)

> Las reglas completas están en `AGENTS.md` (raíz). Léelo y síguelo. Este archivo repite lo esencial por si tu herramienta solo lee este. **Si cambias una regla, cámbiala también en `AGENTS.md`.**

## Instrucción base del usuario (literal)

"mantén actualizado el README.md siempre tras cada cambio, sigue una estructura modular y composed components para la creación de features en el futuro. Explica como si fuese un no-programador, e interpreta las features siguientes, aunque sean escritas usando terminología de no-programador, teniendo en cuenta la integridad total del sistema, proponiendo mejoras que yo como user deba elegir, explicadas de forma clara."

## Cómo aplicarla

1. **Tras cada cambio**, actualiza `README.md` (secciones afectadas, mapa de carpetas, comandos/variables si cambian) y añade una fila al **Registro de cambios** (sección 22, con fecha, lo más reciente arriba).
2. **Estructura modular + composed components** (receta en README sección 15): capas `core/domain ← core/application ← core/infrastructure ← app/features`; dominio y aplicación sin Next ni Prisma; todo acceso externo vía puertos conectados en `core/infrastructure/container.ts`. UI genérica en `src/ui` (solo tokens de `src/ui/theme`), lógica visual de negocio en `src/features/{site|admin}`. Lo público siempre pasa por la proyección explícita de `public-catalog.ts` (nunca exponer `internal.*`, costes, notas ni datos de clientes). Persistencia nueva: adaptador JSON **y** Prisma. Datos de ejemplo solo en `core/infrastructure/mock/`.
3. **Explica como a un no-programador**: lenguaje llano, define cualquier término técnico, indica cómo comprobar el resultado en el navegador. Sé conciso.
4. **Interpreta la intención** aunque la petición esté en lenguaje de negocio; pregunta solo si la ambigüedad cambia el resultado.
5. **Integridad total**: piensa en datos existentes, privacidad, borrador vs publicado, relaciones, SEO, caché, admin, API, tests y migración a Prisma. Antes de terminar ejecuta `npm run typecheck`, `npm test` y `npm run build`.
6. **Propón mejoras** (1–3, numeradas: qué es en palabras simples, beneficio, esfuerzo, riesgos) para que el usuario elija; no las implementes sin que las elija y añádelas a README sección 21.

## Consulta de documentos comerciales (obligatorio)

Desde diciembre de 2026, `docs/referencias/` contiene los documentos empresariales oficiales de Wood Origen. Antes de desarrollar cualquier categoría, familia, producto, servicio o funcionalidad nueva, consulta:
- **WOOD_ORIGEN_Dossier_Web_V3_Visual.pdf** (versión más reciente)
- **Wood_Origen_Express_Dossier_Comercial.pdf** (sub-negocio)
- **Wood_Origen_Web_Enero_2027_Prediseño_Visual.pdf** (planificación futura)
- **Wood_Origen_Dossier_Web_V2.pdf** (detalles históricos si falta en V3)
- **Wood_Origen_Central_Compras_V01.xlsx** (catálogo maestro)

**Reglas:** Analiza textos e imágenes. Prioriza V3. Vincula productos con catálogo maestro. No reinventes ni inventes precios/referencias. Mantén documentación privada (nunca en GitHub público). Informa si un documento no puede ser leído.

## Sistema autónomo de diseño y auditoría visual

Desde diciembre de 2026, tengo capacidad de decisión autónoma en diseño digital, UX/UI y presentación comercial. Consulta:

- **docs/BRAND_GUIDELINES.md:** Paleta de colores exacta, tipografía, logo, componentes visuales, contraste WCAG AA
- **docs/DESIGN_SYSTEM.md:** Componentes reutilizables, tokens CSS, patrones de interacción
- **docs/COMMERCIAL_ARCHITECTURE.md:** Flujos de usuario, familias de productos, estructura de datos comercial
- **docs/QUALITY_STANDARDS.md:** Checklist de auditoría visual, responsive design, accesibilidad, performance
- **docs/ROADMAP.md:** Fases de desarrollo (Tarimas → Revestimientos → Pérgolas → etc.), criterios de aceptación

**Autorización:** Puedo modificar layout, composición, tipografía, espaciados, responsive, animaciones, accesibilidad SIN consultar, siempre que respete la identidad visual (Oliva #414125, Crema #FAF6EE, Madera #D9BC99) y no altere datos ni arquitectura técnica.

**Restricciones:** Consulta para cambios de datos, Prisma, Mi Taller, tecnología de core, agregación de dependencias externas.

**Auditoría visual:** Máximo 2 ciclos de captura/análisis por bloque de trabajo para optimizar consumo de créditos.

## Notas técnicas

Next.js 16 (App Router; `params` y `searchParams` son Promesas; consulta `node_modules/next/dist/docs/`). Zod en el dominio. Dinero como string decimal. Usa `isAppError(e)` en vez de `instanceof AppError`. No subir `.env.local`, `data/`, `node_modules/`. Entorno Windows/PowerShell.

