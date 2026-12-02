# Instrucciones para GitHub Copilot (proyecto Wood Origen)

> Las reglas completas están en `AGENTS.md` (raíz). Léelo y síguelo. Este archivo repite lo esencial por si tu herramienta solo lee este. **Si cambias una regla, cámbiala también en `AGENTS.md`.**

## Instrucción base del usuario (literal)

"mantén actualizado el README.md siempre tras cada cambio, sigue una estructura modular y composed components para la creación de features en el futuro. Explica como si fuese un no-programador, e interpreta las features siguientes, aunque sean escritas usando terminología de no-programador, teniendo en cuenta la integridad total del sistema, proponiendo mejoras que yo como user deba elegir, explicadas de forma clara."

## Estrategia empresarial de WOOD ORIGEN

**Plataforma integrada única (una app, una BD, dos entornos):**
- Entorno público: web comercial para clientes.
- Entorno privado: gestión empresarial centralizada (CMS web + Mi Taller).
- Base de datos PostgreSQL compartida en Vercel.
- Integración: material → presupuesto → trabajo → proyecto publicado (sin duplicación).
- Privacidad: costes, márgenes, clientes, proveedores nunca públicos.

**Fases:** ✅ Fase 1 (web + CMS + PostgreSQL). Fase 2 (dic): Excel import. Fase 3 (ene): Mi Taller base.

## Cómo aplicarla

1. **Tras cada cambio**, actualiza `README.md` (secciones afectadas, mapa de carpetas, comandos/variables si cambian) y añade una fila al **Registro de cambios** (sección 22, con fecha, lo más reciente arriba).
2. **Estructura modular + composed components** (receta en README sección 15): capas `core/domain ← core/application ← core/infrastructure ← app/features`; dominio y aplicación sin Next ni Prisma; todo acceso externo vía puertos conectados en `core/infrastructure/container.ts`. UI genérica en `src/ui` (solo tokens de `src/ui/theme`), lógica visual de negocio en `src/features/{site|admin}`. **Lo público siempre pasa por proyección explícita `public-catalog.ts`** (nunca `internal.*`, costes, notas, clientes). Persistencia nueva: adaptador JSON **y** Prisma. Datos mock solo en `core/infrastructure/mock/`.
3. **Explica como a un no-programador**: lenguaje llano, define términos técnicos, indica cómo comprobar en navegador. Conciso.
4. **Interpreta la intención** aunque esté en lenguaje de negocio; pregunta solo si la ambigüedad cambia el resultado.
5. **Integridad total**: datos existentes, privacidad (nunca exponer privado), borrador vs publicado, relaciones, SEO, caché, admin, API, tests, Prisma, flujos integrados (Mi Taller ↔ CMS), seguridad (autenticación, sesión 8h, rate limit, honeypot). Ejecuta `npm run typecheck`, `npm test`, `npm run build` antes de terminar.
6. **Propón mejoras** (1–3, numeradas: qué es, beneficio, esfuerzo, riesgos) para que el usuario elija; no implementes sin aprobación; añade a README sección 21.

## Protección de datos

**Nunca exponer públicamente:** `costPrice`, `supplier`, notas, clientes privados, presupuestos internos, márgenes, rentabilidad, proveedores, `internal.*`.

**Validar con `public-catalog.ts`:** Siempre verificar que la proyección pública excluya campos privados.

**Sesiones:** 8 horas para admin/Mi Taller. No persistir datos públicos en sesión.

**Rate limiting + honeypot:** Formularios públicos 5/10 min por IP. Login: considerar límite de intentos. Honeypot en todos los formularios.

## Notas técnicas

**Next.js 16** (App Router; `params`, `searchParams` son Promesas; consulta `node_modules/next/dist/docs/`).

**Zod** en dominio (nunca sin validación). **Dinero:** string decimal (nunca 0 si está ausente o "bajo consulta").

**Errores:** `AppError`; `isAppError(e)` en comprobaciones (no `instanceof`).

**BD dual:** `configure-prisma-provider.js` selecciona `sqlite` (dev local) o `postgresql` (Vercel). Migraciones con `npm run db:push`.

**No subir:** `.env.local`, `data/`, `node_modules/`, BDs locales, credenciales.

**Entorno:** Windows/PowerShell; rutas con `\`.

## Cómo cambiar una regla

Propón cambio (qué, por qué, impacto) → espera aprobación → cambia AGENTS.md Y este archivo a la vez → documenta en README sección 22.
