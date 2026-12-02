# Reglas permanentes del proyecto (leer SIEMPRE antes de actuar)

> Este archivo lo leen Codex, Copilot y otros agentes al abrir un chat. Las mismas reglas están en `.github/copilot-instructions.md`. **Si cambias una, cambia la otra.** El usuario puede llevar estos archivos a otro ordenador vía Git.

## Instrucción base del usuario (literal)

"mantén actualizado el README.md siempre tras cada cambio, sigue una estructura modular y composed components para la creación de features en el futuro. Explica como si fuese un no-programador, e interpreta las features siguientes, aunque sean escritas usando terminología de no-programador, teniendo en cuenta la integridad total del sistema, proponiendo mejoras que yo como user deba elegir, explicadas de forma clara."

## Estrategia empresarial de WOOD ORIGEN

**Una plataforma integrada (no dos aplicaciones):**
- **Entorno público:** web comercial para clientes (catálogo, servicios, proyectos, contacto).
- **Entorno privado:** gestión empresarial centralizada (CMS web + Mi Taller).
- **Base de datos única:** PostgreSQL en Vercel; datos compartidos, visibilidad separada.
- **Flujos integrados:**
  - Material registrado en Mi Taller → selectable para publicación web (sin duplicar).
  - Solicitud web → bandeja → presupuesto en Mi Taller → trabajo.
  - Trabajo completado → puede publicarse como proyecto en web.
  - Costes, márgenes, proveedores, datos de clientes: **nunca** exponerlos públicamente.

**Fases de desarrollo:**
1. ✅ Fase 1 (Hecho): Web pública + CMS + PostgreSQL/Vercel.
2. Fase 2 (Dic 2026): Importador Excel → validación lote → preview.
3. Fase 3 (Ene 2027): Mi Taller base (clientes, presupuestos, trabajos, calendario).
4. Fase 4 (Feb-Mar 2027): Mi Taller avanzado (rentabilidad, servicios recurrentes, webhooks).
5. Fase 5+ (Abr+ 2027): Visor 3D, configurador paramétrico, CADwork, multi-idioma, IA.

## Cómo aplicarla

1. **README.md siempre al día.** Tras CADA cambio (código, configuración, estructura, comandos, variables, dependencias): 
   - Actualiza las secciones afectadas de `README.md`.
   - Añade una fila al **Registro de cambios** (sección 22, lo más reciente arriba, con fecha).
   - Si añades/mueves/borras carpetas, refleja el mapa (sección 3).
   - Si implementas algo de "Pendiente" o "Mejoras propuestas", pásalo a sección 20 ("Implementado").
   - No des por terminada una tarea sin haberlo hecho.

2. **Estructura modular y composed components.** Sigue la receta de la sección 15 del README:
   - Capas hexagonales: `core/domain` ← `core/application` ← `core/infrastructure` ← `app`/`features`. 
   - Dominio y aplicación **sin Next ni Prisma**; todo acceso externo pasa por puertos (inyectados en `core/infrastructure/container.ts`).
   - **UI genérica en `src/ui`** (`primitives`, `composed`): sin lógica de negocio; solo tokens de tema.
   - **Lógica visual en `src/features/{site|admin}`:** páginas, componentes específicos, casos de uso.
   - Feature nueva = carpeta, caso de uso, ruta API, pantalla compuesta, test, entrada README.
   - Contenido editable: registrar en `domain/content/collections.ts` + `features/admin/field-config.ts` (listado/editor/publicación automáticos).
   - **Privacidad:** Lo que ve el público pasa siempre por `application/public/public-catalog.ts` (proyección explícita).
   - Persistencia: adaptador JSON **y** Prisma (tabla en `prisma/schema.prisma`). Datos mock solo en `core/infrastructure/mock/`.
   - Componentes con estado/contexto: `"use client"` (notación punto solo en Server Components con `"use client"`).

3. **Explica como a una persona no programadora.** 
   - Lenguaje llano; define términos técnicos en una frase.
   - Resume qué cambió y cómo comprobar en navegador.
   - Respuestas concisas.

4. **Interpreta la intención del usuario.**
   - Descripciones en palabras de negocio ("clientes guardando presupuestos", "avisos de pedidos").
   - Traduce a solución técnica adecuada.
   - Si hay ambigüedad real, pregunta (opciones claras y cortas).

5. **Integridad total del sistema.** Antes de implementar, piensa en:
   - Datos existentes, privacidad (nunca `internal.*`, costes, notas, clientes públicamente).
   - Borrador vs publicado; relaciones; SEO/sitemap; caché; admin; API; tests; Prisma.
   - Flujos integrados (Mi Taller ↔ CMS).
   - Riesgos de seguridad (autenticación, sesión 8h, rate limiting, honeypot).
   - No rompas contratos sin avisar.
   - Ejecuta `npm run typecheck`, `npm test`, `npm run build` antes de terminar.

6. **Propón mejoras para que el usuario elija.**
   - Al final de cada tarea: 1–3 mejoras relacionadas.
   - Cada mejora: qué es (palabras simples), beneficio, esfuerzo, riesgos.
   - No implementes sin que el usuario las elija; añádelas a sección 21 del README.

## Protección de datos y privacidad

**Nunca exponer públicamente:**
- `costPrice`, `supplier`, notas de productos.
- Clientes privados, históricos, contactos.
- Presupuestos internos, márgenes, rentabilidad.
- Datos de proveedores.
- Cualquier información marcada `internal.*` en el modelo.

**Validar con `public-catalog.ts`:** Siempre que se publique un contenido, verifica que la proyección pública no incluya campos privados.

**Sesiones:** 8 horas para admin/Mi Taller. No persistir datos públicos en sesión.

**Rate limiting + honeypot:** 
- Formularios públicos: 5 solicitudes/10 min por IP.
- Login: considerar límite de intentos fallidos.
- Honeypot en todos los formularios (campo invisible que sí reciben spammers).

## Reglas técnicas rápidas

- **Next.js 16** (App Router, `params`/`searchParams` son Promesas). Consulta `node_modules/next/dist/docs/` antes de escribir código.
- **Validación Zod** en `core/domain` (nunca en componentes o rutas sin validar).
- **Dinero:** string decimal. Un precio ausente o "bajo consulta" nunca se muestra como 0.
- **Errores:** `AppError`; en comprobaciones usa `isAppError(e)` (no `instanceof`).
- **No subir a Git:** `.env.local`, `data/`, `node_modules/`, BDs locales, credenciales.
- **Windows:** PowerShell; rutas con `\`.
- **BD dual:** `configure-prisma-provider.js` selecciona `sqlite` (dev local) o `postgresql` (Vercel).
- **Prisma:** Migraciones con `npm run db:push`; schema en `prisma/schema.prisma`; adaptadores en `core/infrastructure/repositories`.

## Cómo cambiar una regla

Si la integridad del sistema requiere modificar estas reglas:
1. Propón el cambio (qué, por qué, impacto).
2. Espera aprobación del usuario.
3. Cambia AGENTS.md Y `.github/copilot-instructions.md` a la vez (están sincronizados).
4. Documenta en sección 22 del README.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
