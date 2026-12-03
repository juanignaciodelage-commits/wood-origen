# Reglas permanentes del proyecto (leer SIEMPRE antes de actuar)

> Este archivo lo leen Codex, Copilot y otros agentes al abrir un chat. Las mismas reglas están en `.github/copilot-instructions.md`. **Si cambias una, cambia la otra.** El usuario puede llevar estos archivos a otro ordenador vía Git.

## Instrucción base del usuario (literal)

"mantén actualizado el README.md siempre tras cada cambio, sigue una estructura modular y composed components para la creación de features en el futuro. Explica como si fuese un no-programador, e interpreta las features siguientes, aunque sean escritas usando terminología de no-programador, teniendo en cuenta la integridad total del sistema, proponiendo mejoras que yo como user deba elegir, explicadas de forma clara."

## Cómo aplicarla

1. **README.md siempre al día.** Tras CADA cambio (código, configuración, estructura, comandos, variables, dependencias): actualiza las secciones afectadas de `README.md` y añade una fila al **Registro de cambios** (sección 22, lo más reciente arriba, con fecha). Si añades/mueves/borras algo, refleja el mapa de carpetas. Si implementas algo de "Pendiente" o "Mejoras propuestas", pásalo a "Hecho". No des por terminada una tarea sin haberlo hecho.
2. **Estructura modular y composed components.** Sigue la receta de la sección 15 del README:
   - Capas hexagonales: `core/domain` ← `core/application` ← `core/infrastructure` ← `app`/`features`. El dominio y la aplicación NO importan Next ni Prisma; todo acceso externo pasa por un puerto (`core/application/ports`) y se conecta solo en `core/infrastructure/container.ts`.
   - UI: piezas genéricas en `src/ui` (`primitives`, `composed`) sin lógica de negocio; la lógica de negocio visual vive en `src/features/{site|admin}`. Los componentes compuestos usan notación de punto (`Card.Body`) y consumen **solo tokens** de `src/ui/theme` (nunca colores ni medidas sueltas).
   - Cada feature nueva = carpeta propia, su caso de uso, su ruta API, su pantalla compuesta con piezas de `ui/`, su test y su entrada en el README.
   - Contenido editable nuevo: se registra en `domain/content/collections.ts` + `features/admin/field-config.ts` (listado, editor y publicación salen solos). Lo que ve el público pasa SIEMPRE por la proyección explícita de `application/public/public-catalog.ts`.
   - Persistencia nueva: adaptador JSON **y** Prisma (y tabla en `prisma/schema.prisma`). Datos de ejemplo solo en `core/infrastructure/mock/`.
   - Componentes con estado/contexto son `"use client"` (no se usa su notación de punto desde Server Components; ver `features/site/MediaGallery.tsx`).
3. **Explica como a una persona no programadora.** Lenguaje llano, sin jerga; si usas un término técnico, defínelo en una frase. Resume qué cambió y cómo comprobarlo en el navegador. Respuestas concisas.
4. **Interpreta la intención.** El usuario describe funciones con palabras de negocio ("que el cliente pueda guardar su presupuesto", "que me avise cuando entre un pedido"). Traduce eso a la solución técnica adecuada; si hay ambigüedad real que cambie el resultado, pregunta antes (opciones claras y cortas).
5. **Integridad total del sistema.** Antes de implementar, piensa en el impacto en todo: datos existentes, privacidad (nunca exponer `internal.*`, costes, notas, datos de clientes), borrador vs publicado, relaciones entre contenidos, SEO/sitemap, caché, admin, API, tests y migración a Prisma. No rompas contratos existentes sin avisarlo. Ejecuta `npm run typecheck`, `npm test` y `npm run build` antes de dar algo por terminado.
6. **Propón mejoras para que el usuario elija.** Al final de cada tarea, ofrece 1–3 mejoras relacionadas, numeradas, cada una con: qué es (en palabras simples), qué ganaría el usuario, esfuerzo aproximado y posibles riesgos. No las implementes sin que el usuario las elija; añádelas a la sección 21 del README.

## Consulta de documentos comerciales (obligatorio)

Desde diciembre de 2026, `docs/referencias/` contiene los documentos empresariales oficiales de Wood Origen. **Antes de desarrollar cualquier categoría, familia, producto, servicio o funcionalidad nueva**, consulta estos documentos en este orden:

1. **WOOD_ORIGEN_Dossier_Web_V3_Visual.pdf** (versión más reciente; prioridad máxima)
   - Especificaciones visuales, estructura y definiciones actuales
2. **Wood_Origen_Express_Dossier_Comercial.pdf** (sub-negocio específico)
   - Productos, referencias, precios y servicios de Wood Origen Express
3. **Wood_Origen_Web_Enero_2027_Prediseño_Visual.pdf** (planificación futura)
   - Especificaciones de nuevas funciones y layout futuro
4. **Wood_Origen_Dossier_Web_V2.pdf** (consulta de detalles históricos vigentes)
   - Recupera información funcional de versiones anteriores si V3 no la tiene
5. **Wood_Origen_Central_Compras_V01.xlsx** (catálogo maestro)
   - Referencias de materiales, códigos de compra, vincular con productos

**Reglas al consultar referencias:**
- Analiza tanto textos como imágenes de los dossiers (estructura visual, flujos, componentes, tipografía).
- Prioriza decisiones del V3; complementa con versiones anteriores solo si falta información.
- Vincula siempre productos comerciales con el catálogo maestro de materiales y datos de "Mi Taller" (si aplica).
- **No reinventes funcionalidades** previamente definidas en los dossiers.
- **No inventes** precios, referencias técnicas, códigos de producto ni características no documentadas.
- Mantén documentación empresarial **privada**: nunca expongas estos documentos en GitHub públicamente ni en la web de cliente.
- **Informa expresamente** si un documento no puede ser leído, interpretado o si contiene ambigüedades que afecten la implementación.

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

---

## Reglas técnicas rápidas

- Next.js 16 (App Router, `params`/`searchParams` son Promesas). Antes de escribir código de Next, consulta `node_modules/next/dist/docs/`.
- Validación con Zod en `core/domain`. Dinero como string decimal; un precio ausente o "bajo consulta" nunca se muestra como 0.
- Errores con `AppError`; en comprobaciones usa `isAppError(e)` (no `instanceof`).
- No subir a Git: `.env.local`, `data/`, `node_modules/`, bases de datos locales.
- Windows: usa PowerShell; rutas con `\`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
