# Wood Origen · Web pública + Panel de administración

> Este documento es la **guía oficial del proyecto**. Está escrito para que lo entienda una persona **sin conocimientos de programación**, y al final de cada bloque técnico hay un apartado "En palabras simples".
> **Se actualiza tras cada cambio** (ver [Reglas de trabajo con IA](#16-reglas-de-trabajo-con-ia-y-cómo-llevarlas-a-otro-ordenador)).

---

## Índice

1. [¿Qué es este proyecto?](#1-qué-es-este-proyecto)
2. [Puesta en marcha paso a paso](#2-puesta-en-marcha-paso-a-paso)
3. [Mapa del proyecto (carpetas)](#3-mapa-del-proyecto-carpetas)
4. [Cómo funciona por dentro](#4-cómo-funciona-por-dentro)
5. [La web pública (lo que ve el cliente)](#5-la-web-pública-lo-que-ve-el-cliente)
6. [El panel de administración](#6-el-panel-de-administración)
7. [Cómo cambiar el aspecto (colores, tipografías, estilo)](#7-cómo-cambiar-el-aspecto-colores-tipografías-estilo)
8. [Contenidos: qué se puede gestionar y qué campos tiene cada uno](#8-contenidos-qué-se-puede-gestionar-y-qué-campos-tiene-cada-uno)
9. [Imágenes](#9-imágenes)
10. [Solicitudes de clientes y estimaciones](#10-solicitudes-de-clientes-y-estimaciones)
11. [Seguridad y privacidad](#11-seguridad-y-privacidad)
12. [Datos de ejemplo (mock) y cómo quitarlos](#12-datos-de-ejemplo-mock-y-cómo-quitarlos)
13. [Pasar a base de datos (Prisma)](#13-pasar-a-base-de-datos-prisma)
14. [Variables de configuración (.env)](#14-variables-de-configuración-env)
15. [Cómo añadir una función nueva (receta modular)](#15-cómo-añadir-una-función-nueva-receta-modular)
16. [Reglas de trabajo con IA y cómo llevarlas a otro ordenador](#16-reglas-de-trabajo-con-ia-y-cómo-llevarlas-a-otro-ordenador)
17. [Pruebas automáticas](#17-pruebas-automáticas)
18. [Publicar la web en internet (despliegue)](#18-publicar-la-web-en-internet-despliegue)
19. [Problemas frecuentes](#19-problemas-frecuentes)
20. [Estado actual: qué está hecho y qué falta](#20-estado-actual-qué-está-hecho-y-qué-falta)
21. [Mejoras propuestas (para que elijas)](#21-mejoras-propuestas-para-que-elijas)
22. [Registro de cambios](#22-registro-de-cambios)
23. [Glosario](#23-glosario)

> **📚 Documentación técnica detallada:** consulta [`docs/README.md`](docs/README.md) para un índice de arquitectura, catálogo de datos, roadmap, production, reglas IA y auditoría.

---

## 1. ¿Qué es este proyecto?

**WOOD ORIGEN** es una **plataforma empresarial integrada** (una sola aplicación, un solo backend, una sola base de datos) dividida en dos grandes entornos:

### Entorno 1: Web Pública (Comercial)

Lo que ven los **clientes**:

| Sección | Para qué | Ruta |
|---------|----------|------|
| **Catálogo** | Productos, categorías, variantes | `/productos`, `/servicios` |
| **Proyectos** | Realizaciones anteriores | `/proyectos` |
| **Solicitudes** | Pedir presupuesto, muestra, contactar | `/contacto`, formularios en fichas |
| **Información** | FAQ, páginas de contenido | `/preguntas-frecuentes`, `/[slug]` |

### Entorno 2: Gestión Privada Integrada (Para TI)

Lo que ves **tras iniciar sesión** (`/admin`):

#### **CMS — Gestión Comercial de la Web**
- Catálogo comercial (productos, categorías, variantes)
- Servicios y proyectos
- Solicitudes de clientes
- Imágenes y recursos
- Páginas y SEO
- Publicación versioning (borrador vs. publicado)

#### **MI TALLER — Gestión Empresarial**
- **Clientes:** datos, historial, contactos
- **Presupuestos:** creación, seguimiento, aceptación
- **Trabajos:** planificación, estado, equipo asignado
- **Calendario:** proyectos, hitos, citas
- **Materiales:** inventario, novedades, referencias
- **Proveedores:** datos, compras, histórico
- **Compras:** pedidos, recepción, pagos
- **Herramientas e Inversiones:** inversión, amortización
- **Ingresos y Gastos:** contabilidad, cobros parciales
- **Rentabilidad:** márgenes, análisis
- **Servicios Habituales:** mantenimiento, revisiones

### El Ecosistema Único

```
┌──────────────────────────────────────────────────────────────┐
│                   WOOD ORIGEN (Único)                        │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  PUBLIC WEB                      PRIVATE MANAGEMENT         │
│  (Clientes ven)                  (Tú + Equipo ven)          │
│                                                              │
│  ├─ Catálogo                     ├─ CMS                      │
│  ├─ Proyectos                    │  ├─ Productos             │
│  ├─ Contacto                     │  ├─ Servicios             │
│  └─ Info                         │  ├─ Solicitudes           │
│                                  │  └─ Imágenes/Páginas      │
│                                  │                           │
│                                  ├─ MI TALLER                │
│                                  │  ├─ Clientes              │
│                                  │  ├─ Presupuestos          │
│                                  │  ├─ Trabajos              │
│                                  │  ├─ Materiales             │
│                                  │  ├─ Proveedores           │
│                                  │  ├─ Compras               │
│                                  │  ├─ Rentabilidad          │
│                                  │  └─ ...                   │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│  Backend Único (API v1) + PostgreSQL Único                  │
│  - Un código, dos realidades                                │
│  - Privacidad estricta (nunca expone datos internos)        │
│  - Integración fluida (materiales → catálogo, etc.)        │
└──────────────────────────────────────────────────────────────┘
```

### Cómo Funciona la Integración

**Un material registrado en Mi Taller** puede:
1. Usarse para presupuestos internos (sin duplicar)
2. Publicarse en la web seleccionándolo y aprobándolo
3. Cambiar de precio público sin afectar el coste interno

**Una solicitud recibida desde la web** puede:
1. Llegar a la bandeja de gestión
2. Convertirse en un presupuesto en Mi Taller
3. Evolucionar a un trabajo asignado

**Un trabajo completado en Mi Taller** puede:
1. Guardarse como proyecto
2. Seleccionarse para publicar como "realización anterior"
3. Aparecer en la web con fotos y descripción

**Los costes, márgenes, proveedores y datos de clientes internos:**
- ✅ Visibles en Mi Taller (tu gestión interna)
- ❌ **Nunca** expuestos en la web pública
- ✅ Protegidos por una proyección explícita de datos

### Tecnologías

Una sola plataforma: **Next.js 16 (App Router) · React 19 · TypeScript · Zod (validación) · Prisma 6 (PostgreSQL) · Vitest (tests)**. Sin Tailwind: el estilo va con variables CSS y *CSS Modules*.

> **En palabras simples:** 
> 
> Antes: una tienda-escaparate con una trastienda separada.
> 
> Ahora: un único negocio con dos "frentes" (cliente + interno). Desde la trastienda (gestión privada) sacas ideas al escaparate (web pública). Los materiales, clientes y trabajos están en un único registro central, pero cada cual ve solo lo que le corresponde. No hay duplicación, todo fluye.

---

## 2. Puesta en marcha paso a paso

### Requisitos (una sola vez)
1. Instalar **Node.js 22 o superior** (https://nodejs.org). Comprobar: abrir una terminal y escribir `node -v`.
2. (Opcional) **Git**, para guardar el proyecto en GitHub y llevarlo a otro ordenador.

### Arrancar
Abre una terminal **dentro de la carpeta del proyecto** y ejecuta:

```bash
npm install                 # descarga todo lo necesario (solo la primera vez)
copy .env.example .env.local   # (en Mac/Linux: cp .env.example .env.local) crea tu configuración
npm run dev                 # enciende el proyecto en modo desarrollo
```

Luego abre en el navegador:

- **Web pública:** http://localhost:3000
- **Administración:** http://localhost:3000/admin
  - Usuario de desarrollo: `admin@woodorigen.local`
  - Contraseña de desarrollo: `admin1234`
  - (Cámbialos en `.env.local` — ver [sección 14](#14-variables-de-configuración-env)).

La primera vez, el proyecto **se llena solo con datos de ejemplo** (productos, servicios, preguntas…). No necesitas instalar ninguna base de datos.

### Comandos disponibles

| Comando | Para qué sirve |
|---|---|
| `npm run dev` | Modo desarrollo (se recarga solo al guardar cambios). |
| `npm run build` | Prepara la versión final para publicar. |
| `npm run start` | Arranca la versión final (después de `build`). |
| `npm test` | Ejecuta las pruebas automáticas. |
| `npm run typecheck` | Revisa errores de tipos en el código. |
| `npm run db:push` / `db:migrate` / `db:seed` / `db:studio` / `db:generate` | Comandos de la base de datos Prisma (ver [sección 13](#13-pasar-a-base-de-datos-prisma)). |

> **En palabras simples:** instala Node, ejecuta `npm install` una vez, y después cada día solo `npm run dev` y abre `localhost:3000`.

---

## 3. Mapa del proyecto (carpetas)

```
nacho-page/
├─ README.md                 ← este documento
├─ AGENTS.md                 ← reglas para IAs (Codex, Copilot…) — ver sección 16
├─ .github/copilot-instructions.md  ← mismas reglas para GitHub Copilot
├─ .env.example              ← plantilla de configuración (copiar a .env.local)
├─ package.json              ← lista de dependencias y comandos
├─ prisma/                   ← esquema de base de datos (Prisma) y seed
├─ data/                     ← (se crea sola) datos y fotos subidas en modo "JSON"
├─ docs/
│  ├─ API.md                 ← contrato de la API (para programadores)
│  └─ PRISMA.md              ← guía de migración a base de datos
├─ tests/                    ← pruebas automáticas
└─ src/
   ├─ core/                  ← EL CEREBRO (backend, arquitectura hexagonal)
   │  ├─ domain/             ← qué es un producto, un precio, una solicitud… y sus reglas
   │  ├─ application/        ← lo que se puede hacer (publicar, subir imagen, pedir presupuesto…)
   │  │  ├─ ports/           ← "enchufes": qué necesita el cerebro del exterior
   │  │  ├─ public/          ← qué datos se muestran al público
   │  │  ├─ admin/           ← operaciones del panel
   │  │  └─ requests/        ← envío de solicitudes
   │  └─ infrastructure/     ← los "aparatos" que se conectan a los enchufes
   │     ├─ persistence/     ← guardar en archivos JSON
   │     ├─ prisma/          ← guardar en base de datos
   │     ├─ storage/         ← guardar las imágenes
   │     ├─ security/        ← sesión del admin y límite de envíos
   │     ├─ next/            ← avisar a la web de que se actualice
   │     ├─ mock/            ← ⚠ DATOS DE EJEMPLO (fáciles de borrar)
   │     └─ container.ts     ← aquí se "conecta" todo
   ├─ app/                   ← las páginas y rutas (lo que Next.js sirve)
   │  ├─ (site)/             ← web pública
   │  ├─ admin/              ← panel de administración
   │  ├─ api/v1/public/      ← API para la web
   │  ├─ api/v1/admin/       ← API del panel (protegida)
   │  └─ media/[id]/         ← entrega las imágenes subidas
   ├─ ui/                    ← SISTEMA DE DISEÑO (piezas visuales reutilizables)
   │  ├─ theme/              ← colores, tipografías, espaciados (los "tokens")
   │  ├─ primitives/         ← piezas básicas: Botón, Tarjeta, Campo, Insignia…
   │  └─ composed/           ← piezas compuestas: Sección, Hero, Acordeón, Tabla, Galería…
   ├─ features/              ← funciones completas montadas con las piezas de ui/
   │  ├─ site/               ← de la web pública (tarjetas, filtros, formularios…)
   │  └─ admin/              ← del panel (editor, biblioteca de imágenes, bandeja…)
   └─ lib/                   ← utilidades pequeñas (peticiones, helpers)
```

**Regla de oro de dependencias** (qué puede "mirar" a qué):

```
domain  ←  application  ←  infrastructure  ←  app / features
(reglas)   (acciones)      (aparatos)          (pantallas)
```
Lo de la izquierda **nunca** conoce a lo de la derecha. Por eso se puede cambiar de "archivos JSON" a "base de datos" sin tocar las reglas ni las pantallas.

> **En palabras simples:** `core` = el cerebro; `ui` = las piezas Lego visuales; `features` = construcciones hechas con esas piezas; `app` = las páginas finales.

---

## 4. Cómo funciona por dentro

### 4.1 Arquitectura hexagonal (la idea del "enchufe")
El cerebro (`core/application`) define **enchufes** llamados *puertos* (por ejemplo: "necesito guardar contenido", "necesito guardar una imagen"). Fuera hay **aparatos** (*adaptadores*) que encajan:

| Enchufe (puerto) | Aparato actual | Aparato futuro posible |
|---|---|---|
| `ContentRepository` (guardar contenido) | Archivos JSON | Base de datos (Prisma, **ya hecho**) |
| `RequestRepository` (guardar solicitudes) | Archivos JSON | Prisma (**ya hecho**) |
| `MediaRepository` / `MediaStorage` (fotos) | JSON + carpeta del disco | Prisma + S3 / Cloudflare R2 |
| `AuditLog` (historial) | JSON | Prisma |
| `CacheInvalidator` (refrescar la web) | `revalidatePath` de Next | CDN, webhooks |
| `RateLimiter` (anti-spam) | Memoria | Redis |
| `RequestNotifier` (avisos) | Escribe en consola | Email, Slack, WhatsApp |
| `AdminSessionService` (login) | Un usuario por `.env` | Usuarios en base de datos |

Todo se enchufa en un único archivo: `src/core/infrastructure/container.ts`.

### 4.2 Contenido con "borrador" y "publicado"
Cada contenido (producto, servicio…) es un **registro** con dos copias:

- **Borrador:** lo que editas en el admin.
- **Publicado:** la copia que ve el público.

Otros datos del registro: `revision` (sube cada vez que guardas), `publishedVersion` (sube cada vez que publicas), `status` (`draft` / `published` / `archived`) y `slugHistory` (direcciones antiguas).

Flujo:
1. **Guardar borrador** → solo cambia el borrador. La web no se entera.
2. **Validar** → comprueba que todo está completo y que lo relacionado está publicado.
3. **Publicar** → copia borrador → publicado y **refresca la web**. Si el refresco falla, la publicación se **deshace** (nunca queda a medias).
4. **Retirar** (quita de la web, queda borrador), **Archivar** (lo esconde del todo) o **Restaurar**.

**Protección contra pisarse:** si dos personas editan lo mismo, la segunda recibe un aviso ("fue modificado por otra persona") en vez de borrar los cambios de la primera.

**Cambiar una dirección (slug):** si cambias `/productos/iroko` por `/productos/iroko-africano`, la dirección antigua **sigue funcionando** y redirige a la nueva. Si retiras un contenido, la web muestra "no disponible".

**Dependencias:** no puedes publicar un producto cuya categoría no esté publicada, ni retirar una categoría que tenga productos publicados.

### 4.3 La web solo ve una "proyección pública"
El archivo `core/application/public/public-catalog.ts` convierte el contenido interno en datos públicos **campo por campo**, con una lista explícita de lo permitido. Datos como **costes de compra, márgenes, proveedor, notas privadas, cliente del proyecto** viven en un bloque `internal` y **nunca se envían** al navegador público. Hay un test que lo vigila.

### 4.4 Cómo se pinta la web
Las páginas públicas se generan **en cada visita** (`force-dynamic` en `(site)/layout.tsx`), así que lo que publicas aparece al instante. (Con base de datos se puede cambiar a "caché temporal" para ir más rápido — ver [sección 21](#21-mejoras-propuestas-para-que-elijas).)

> **En palabras simples:** el admin edita una copia de trabajo; "Publicar" la convierte en la copia oficial. El cerebro solo enseña al público una selección de campos permitidos, jamás tus costes ni notas.

---

## 5. La web pública (lo que ve el cliente)

| Dirección | Qué muestra |
|---|---|
| `/` | Portada: cabecera con imagen, puntos fuertes, categorías, productos destacados, servicios, proyectos, preguntas y llamada a contacto. |
| `/productos` | Catálogo completo con **filtros reales**, orden y paginación. |
| `/categorias/{slug}` | Productos de una categoría (p. ej. `/categorias/tarimas`). |
| `/productos/{slug}` | Ficha: galería, selector de variante (color/largos), precio, pedir **muestra** o **presupuesto**, especificaciones, servicios y proyectos relacionados. |
| `/servicios` · `/servicios/{slug}` | Servicios; la ficha incluye precio, **calculadora orientativa** (m² × precio), complementos y formulario. |
| `/proyectos` · `/proyectos/{slug}` | Proyectos con ficha (datos, alcance) y botón "Quiero un proyecto similar". |
| `/preguntas-frecuentes` | Acordeón agrupado por temas. |
| `/contacto` | Formulario de contacto, datos de la empresa y zonas de servicio. |
| `/p/{slug}` | Páginas de texto creadas en el admin (p. ej. `/p/sobre-nosotros`, `/p/politica-de-privacidad`). |
| `/sitemap.xml` · `/robots.txt` | Para Google. El sitemap **solo** lista contenido publicado e indexable. |

Detalles que conviene saber:
- **Filtros:** salen de los **atributos reales de las variantes publicadas** (por ejemplo "Tono", "Mantenimiento", "Uso"). Si añades un atributo nuevo en una variante, aparece solo como filtro. Los filtros viven en la dirección (URL), así que se pueden compartir.
- **Precios:** un precio "bajo consulta" se muestra como **"Consultar"**, nunca como 0 €. Los precios con `indicative` se presentan como orientativos.
- **SEO:** cada página tiene título, descripción, canonical, indexable y Open Graph editables. Se incluye marcado de empresa (LocalBusiness) y de FAQ **solo con datos reales**; no se inventan ofertas, reseñas ni certificaciones.
- **Imágenes pendientes:** si un contenido aún no tiene foto, se pinta un **placeholder con veta de madera** con el nombre.
- Menú móvil sin JavaScript (desplegable nativo).

---

## 6. El panel de administración (Gestión privada integrada)

Entra en `/admin`. Sin sesión te lleva a `/admin/login`. La sesión dura 8 horas.

### Acceso y Seguridad
- 🔐 **Solo para ti/equipo con sesión:** datos de clientes, costes, márgenes, compras nunca se exponen en web pública.
- 🔄 **Datos compartidos entre CMS y Mi Taller:** un cliente, un material, una compra son un único registro en la BD, visible desde ambas áreas.
- 📊 **Integración fluida:** solicitudes de web → presupuestos en Mi Taller; trabajos completos → proyectos en web.

### Área 1: CMS (Gestión Comercial Web)

| Menú | Para qué |
|---|---|
| **Panel** | Resumen: contenidos publicados/en borrador, últimas solicitudes, actividad. |
| **Empresa y portada** | Nombre, contacto, zonas, menú, hero, pie. |
| **Productos** | Nombre, categoría, precio público, variantes, imágenes, SEO. 🔒 coste interno, proveedor. |
| **Categorías** | Agrupan productos; nombre, slug, imagen, orden. |
| **Servicios** | Descritos, calculadora, complementos. |
| **Proyectos** | Realizaciones anteriores con fotos. |
| **Preguntas frecuentes** | FAQ del sitio. |
| **Páginas** | Contenido editorial (política, sobre nosotros…). |
| **Imágenes** | Biblioteca; subir, texto alternativo, borrar. |
| **Solicitudes de clientes** | Presupuestos, muestras, contactos desde la web. |

### Área 2: MI TALLER (Gestión Empresarial) — Próximamente

| Menú | Para qué |
|---|---|
| **Clientes** | Base de datos de clientes, contactos, histórico, comunicación. |
| **Presupuestos** | Creación, seguimiento, aprobación, rechazo. |
| **Trabajos** | Planificación, estado (pendiente, en ejecución, completado), equipo, timeline. |
| **Calendario** | Proyectos, hitos, citas, agenda del equipo. |
| **Materiales** | Inventario, referencias propias, novedades, enlaces a proveedores. |
| **Proveedores** | Datos, histórico de compras, condiciones. |
| **Compras** | Pedidos, recepción, pagos a proveedores. |
| **Herramientas e Inversiones** | Inventario, amortización, seguimiento de valor. |
| **Ingresos y Gastos** | Contabilidad, cobros parciales, formas de pago. |
| **Rentabilidad** | Márgenes, análisis por producto/servicio/proyecto. |
| **Servicios Habituales** | Mantenimiento recurrente, revisiones, contratos. |

### Cómo editar un contenido (Ejemplo: Producto)

1. **CMS** → **Productos** → clic en producto (o **Nuevo**).
2. Cambias lo que quieras. Los campos con 🔒 (**internos**) no se publican en web.
3. Botones superiores:
   - **Validar:** dice qué falta para publicar.
   - **Guardar borrador:** guarda sin cambiar web.
   - **Publicar / Publicar cambios:** guarda y actualiza web.
   - **Retirar:** quita de web (vuelve a borrador).
   - **Archivar:** oculta del todo (se puede **Restaurar**).
4. Estados: *Borrador* / *Publicado* / *Cambios sin publicar*.

### Integración entre CMS y Mi Taller

**Un material registrado en Mi Taller:**
- ✅ Se usa para presupuestos internos (sin duplicar)
- ✅ Se selecciona para publicarse como producto (versioning público/privado)
- ✅ Cambios de precio interno no afectan precio web

**Una solicitud desde web:**
- ✅ Llega a "Solicitudes de clientes" (CMS)
- ✅ Se convierte en presupuesto (Mi Taller)
- ✅ Se genera automáticamente una referencia (WO-2026-0001)

**Un trabajo completado:**
- ✅ Se guarda en Mi Taller (con costes y equipo)
- ✅ Se selecciona para publicar como "proyecto" en web
- ✅ Aparece en web sin exponer datos internos

> **En palabras simples:** 
> 
> El admin es un único lugar con dos "frentes". Desde CMS gestionas qué ve el cliente. Desde Mi Taller gestionas tu negocio (gastos, clientes, trabajos). Un cliente, un material, una compra existen una sola vez en la BD. Cada frente ve solo lo suyo.

> **En palabras simples:** el admin es un formulario por cada cosa. Editas, validas, publicas. Lo que tiene candado 🔒 es solo para ti.

---

## 7. Cómo cambiar el aspecto (colores, tipografías, estilo)

El diseño funciona por **"tokens"** (valores con nombre) en **3 capas**, todo en `src/ui/theme/`:

| Capa | Archivo | Qué contiene | ¿Lo tocas? |
|---|---|---|---|
| 1. Primitivos | `primitives.css` | La paleta cruda (`--p-forest-600`), espaciados, radios, sombras, tamaños de letra. | Para añadir colores nuevos. |
| 2. **Tema** | `semantic.css` | Roles: `--color-brand` (color de marca), `--color-surface` (fondo de tarjetas), `--font-heading`, `--radius-card`… | **Aquí cambias la marca.** |
| 3. Componente | `components.css` | Ajustes por pieza: `--button-radius`, `--card-padding`, `--input-height`… | Para retoques finos. |

Más archivos: `themes.css` (temas alternativos), `base.css` (reglas generales), `tokens.ts` (los mismos tokens para usarlos desde código).

### Ejemplos rápidos
- **Cambiar el verde de marca:** en `semantic.css`, `--color-brand: var(--p-forest-600);` → pon otro color (p. ej. `#1f6f8b`).
- **Botones menos redondos:** en `components.css`, `--button-radius: var(--radius-md);`
- **Otra fuente de títulos:** en `src/app/layout.tsx` cambia `Newsreader` por otra de Google Fonts.
- **Tema alternativo completo:** en `themes.css` hay un tema `forest` (oscuro). Actívalo cambiando en `src/app/layout.tsx` `data-theme="wood"` por `data-theme="forest"`. Puedes crear el tuyo copiando ese bloque.
- **El admin** usa su propio tema `admin` (gris sobrio y compacto), independiente de la web.

### Piezas visuales (`src/ui/`)
- **Primitives:** `Button`/`ButtonLink`, `Badge`, `Card` (+`.Media .Body .Title .Text .Footer`), `Field` (+`.Label .Input .Textarea .Select .Hint .Error`), `Checkbox`, `Media` (imagen con placeholder), `Notice`, `Container`, `Stack`, `Row`, `Grid`, `Heading`, `Text`, `Icon`.
- **Composed:** `Section` (+`.Header .Title .Description .Actions`), `Hero` (+`.Eyebrow .Title .Text .Actions .Highlights`), `Accordion`, `Table`, `Breadcrumbs`, `Gallery` (+`.Viewport .Thumbs`).
- **Composed components** = piezas que se montan como bloques: `<Card><Card.Media/><Card.Body>…</Card.Body></Card>`.

> Nota técnica: `Field` y `Gallery` necesitan estado y son componentes de cliente (`"use client"`); se usan dentro de otros componentes de cliente (ver `features/site/MediaGallery.tsx`).

**Regla:** ningún componente de `ui/` conoce el negocio (productos, precios…). Eso lo hace `features/`.

> **En palabras simples:** cambias un color en un solo archivo y se actualiza en toda la web y los botones/tarjetas se ajustan solos.

---

## 8. Contenidos: qué se puede gestionar y qué campos tiene cada uno

Definidos en `src/core/domain/content/entities.ts` (reglas) y `src/features/admin/field-config.ts` (formulario del admin).

| Contenido | Campos principales |
|---|---|
| **Empresa** (único) | Nombre, eslogan, descripción, logo, email, teléfono, WhatsApp, dirección, horario, zonas de servicio, menú, botón de cabecera, hero (sobretítulo, título, subtítulo, imagen, 2 botones, 4 puntos fuertes con icono), nota del pie, SEO. |
| **Categoría** | Nombre, slug, descripción, imagen, orden, SEO. |
| **Producto** | Nombre, slug, categoría, frase corta, descripción, etiqueta, aplicaciones, especificaciones, imagen principal, galería, variantes, servicios relacionados, disponibilidad, modalidades (suministro / suministro+instalación / solo instalación), precio, destacado, admite presupuesto, SEO. 🔒 interno: código, proveedor, referencia, URL origen, coste de compra, margen, revisión interna, "seleccionado para web", notas. |
| **Variante** | Nombre, color, largos, atributos, disponibilidad, precio, imagen, "autorizada". 🔒 coste y referencia. |
| **Servicio** | Nombre, slug, resumen, descripción, imágenes, precio, "qué incluye", "qué comprobar", complementos, **estimador** (activar, etiqueta, mín/máx, importe mínimo, aviso), productos relacionados, orden, SEO. 🔒 coste por unidad y notas. |
| **Proyecto** | Nombre, slug, resumen, descripción, "conceptual", destacado, imágenes, ficha (pares dato/valor), alcance, servicios y productos relacionados, SEO. 🔒 cliente y notas. |
| **Pregunta frecuente** | Pregunta, respuesta, grupo, orden, destacada en portada. |
| **Página** | Título, slug, introducción, secciones (encabezado, texto, imagen), SEO. |

### Estados que NO se mezclan
Para no confundirte, el sistema separa cosas que parecen iguales:
- **Publicación:** borrador / publicado / archivado (lo que ve el público).
- **Revisión interna** del producto (pendiente / aprobado / rechazado): **no** significa publicado.
- **Seleccionado para web:** **no** significa publicado.
- **Autorizada** (variante): permite que esa variante salga cuando el producto se publique.
- **Admite presupuesto:** si es falso, no se aceptan solicitudes de ese producto.

### Precios (reglas)
- Tipos: **exacto**, **desde**, **rango** (mín–máx), **bajo consulta**.
- Los importes se guardan como **texto decimal** (`"39.50"`) para no tener errores de redondeo.
- "Bajo consulta" no admite importe; "rango" exige mínimo y máximo coherentes.
- Se puede indicar si lleva **IVA**, tipo de IVA, condiciones y si es **orientativo**.
- El proyecto **nunca** convierte un coste de proveedor en precio público: son campos distintos.

---

## 9. Imágenes

- **Subir:** en `/admin/media` (arrastrar o elegir, varias a la vez) o desde cualquier campo de imagen del editor ("Subir nueva").
- **Límites:** máximo **5 MB**; formatos **JPG, PNG, WebP, AVIF**. Se comprueba el **contenido real** del archivo (no solo la extensión), así que un archivo peligroso renombrado a `.png` se rechaza.
- **Texto alternativo (alt):** edítalo en la biblioteca; mejora accesibilidad y SEO.
- **Dónde se guardan:** carpeta `data/uploads/` (o `UPLOADS_DIR`). Se entregan en `/media/{id}`.
- **Borrar:** si la imagen está en uso en algún contenido, el sistema **no te deja** borrarla.
- **Cómo las usa la web:** el contenido guarda el **ID** de la imagen; la web resuelve la dirección y el texto alternativo. Si una imagen se pierde, la web usa el placeholder.
- Las imágenes del sistema de ejemplo **no existen**: hasta que subas fotos verás placeholders.

Para producción sin disco persistente (muchos hostings en la nube), se puede guardar en **S3/R2**: solo hay que implementar 3 funciones (`put`, `read`, `remove`) del puerto `MediaStorage`.

---

## 10. Solicitudes de clientes y estimaciones

### Tipos
- **Presupuesto** (`/api/v1/public/quote-requests`) — desde fichas de producto o servicio.
- **Muestra** (`/sample-requests`) — exige producto **y** variante.
- **Contacto** (`/contact-requests`) — formulario general (mensaje obligatorio).

### Qué envía el navegador y qué decide el backend
El navegador envía: datos de contacto, mensaje, **IDs** (producto/variante/servicio), cantidad con unidad, página de origen, aceptación de privacidad y una **clave única** de envío. **Nunca** envía precios ni totales.

El backend:
1. Valida los datos y que los IDs existan **y estén publicados**.
2. Calcula la estimación con el **precio público vigente**.
3. Guarda la solicitud **una sola vez** (si el cliente pulsa dos veces o hay reintento, devuelve la misma referencia `WO-2026-0001`).
4. Anota en la solicitud el contexto (nombre del producto, versión publicada) y la aceptación de privacidad (fecha y versión de la política).
5. Después de guardar, avisa (ahora escribe en la consola). Un fallo del aviso **no** pierde la solicitud.

Una solicitud **no** es un pedido ni un presupuesto contractual (el mensaje de confirmación lo dice).

### Calculadora orientativa
`cantidad × precio unitario público`, con **importe mínimo** si está configurado (ej.: 25 m² × 39 € = 975 €; 5 m² → mínimo 290 €). Si el servicio no tiene precio con importe → "Requiere presupuesto". Cálculo en céntimos enteros (sin errores decimales).

### Antispam
- **Honeypot:** campo oculto que solo rellenan los bots (se descartan en silencio).
- **Límite:** 5 solicitudes cada 10 minutos por visitante.

### Gestión en el admin (`/admin/requests`)
Lista con filtros por estado, datos de contacto, lo que pidió, estimación, página de origen, privacidad, **estado** (Nueva / En curso / Respondida / Cerrada / Spam) y **notas internas** (se guardan al salir del campo).

---

## 11. Seguridad y privacidad

- **Login del admin:** email + contraseña desde `.env`; sesión firmada (HMAC) en una cookie `httpOnly`, `sameSite=lax`, `secure` en producción. Comparaciones a tiempo constante.
- **Producción sin configurar:** si falta `SESSION_SECRET` o `ADMIN_PASSWORD`, el admin queda **deshabilitado** (no hay contraseña por defecto en producción).
- **CSRF:** las operaciones que modifican datos comprueban el origen de la petición.
- **Páginas del admin** con `noindex` y bloqueadas en `robots.txt`.
- **Datos internos** nunca salen al público (proyección explícita + test).
- **Imágenes:** validación por firma, tamaño, cabeceras `nosniff` y CSP restrictivo al servirlas.
- **Errores estables:** la API responde siempre `{ "error": { "code", "message" } }` sin detalles internos.
- **Historial:** cada acción importante (publicar, retirar, subir…) queda en el registro de actividad del Panel.
- **No hay** (todavía): roles múltiples, autenticación en dos pasos, límite de intentos de login. Ver [mejoras](#21-mejoras-propuestas-para-que-elijas).

---

## 12. Datos de ejemplo (mock) y cómo quitarlos

Todos los datos de demostración están **aislados** en `src/core/infrastructure/mock/seed.ts`. Incluye: empresa, 6 categorías, 13 productos (6 tarimas, 3 pérgolas y 4 más), 3 servicios, 3 proyectos, 5 preguntas y 2 páginas. Precios **simulados**; IDs fijos (`prd_iroko`, `srv_restauracion`, `cat_tarimas`…).

Se cargan **solo si el almacén está vacío**.

**Para no cargarlos sin borrar código:** `USE_MOCK_DATA=false` en `.env.local`.

**Para eliminarlos del todo:**
1. Borra la carpeta `src/core/infrastructure/mock/` y el archivo `prisma/seed.ts`.
2. En `src/core/infrastructure/container.ts`: quita el `import { seedMockContent }` y el bloque marcado `// MOCK`.
3. En `tests/helpers.ts`: sustituye `seedMockContent` por tus datos de prueba (los tests usan los IDs del mock).

**Para volver a empezar de cero** (modo JSON): para el servidor y borra la carpeta `data/`.

> **En palabras simples:** los datos de ejemplo están en un único cajón. Se pueden apagar con un interruptor o tirar el cajón entero.

---

## 13. Pasar a base de datos (Prisma)

Ya está **preparado y probado**: `prisma/schema.prisma` + adaptadores en `src/core/infrastructure/prisma/`. Los mismos tests pasan con JSON y con Prisma.

**Probar en local (SQLite, sin servidor):**
```
# .env.local
DATA_PROVIDER=prisma
DATABASE_URL="file:./dev.db"
```
```bash
npm run db:push    # crea las tablas
npm run dev
```

**Producción (PostgreSQL):** cambia `provider = "sqlite"` a `"postgresql"` en `prisma/schema.prisma`, pon tu `DATABASE_URL`, ejecuta `npm run db:migrate` y usa `USE_MOCK_DATA=false`.

**Tablas:** `ContentRecord` (todo el contenido editorial en JSON versionado), `RequestRecord`, `MediaAsset`, `AuditEntry`, `Counter`. Guía completa: [`docs/PRISMA.md`](docs/PRISMA.md).

**Probar los tests contra Prisma:**
```
TEST_DB=prisma DATABASE_URL=file:./test.db npm test
```
(En PowerShell: `$env:TEST_DB="prisma"; $env:DATABASE_URL="file:./test.db"; npm test`).

---

## 14. Variables de configuración (.env)

Se definen en `.env.local` (copia de `.env.example`). **Nunca** subas `.env.local` a Git (ya está ignorado).

| Variable | Ejemplo | Qué hace |
|---|---|---|
| `ADMIN_EMAIL` | `admin@woodorigen.local` | Usuario del admin. |
| `ADMIN_PASSWORD` | `cambia-esta-clave` | Contraseña del admin. **Obligatoria en producción.** |
| `SESSION_SECRET` | (texto largo aleatorio, ≥32) | Firma las sesiones. **Obligatoria en producción.** |
| `SITE_URL` | `https://woodorigen.com` | Dirección pública (sitemap, canonical, Open Graph). |
| `DATA_PROVIDER` | `json` o `prisma` | Dónde se guardan los datos. |
| `DATA_DIR` | `./data` | Carpeta del modo JSON. |
| `UPLOADS_DIR` | `./data/uploads` | Carpeta de las imágenes subidas. |
| `DATABASE_URL` | `file:./dev.db` | Conexión a base de datos (solo con `prisma`). |
| `USE_MOCK_DATA` | `true` / `false` | Cargar o no los datos de ejemplo. |

---

## 15. Cómo añadir una función nueva (receta modular)

Principios: **modular**, **composed components**, y **cada capa en su sitio**. Receta general:

1. **Define la regla en el dominio** (`core/domain`): qué datos tiene y qué es válido (schema Zod).
2. **Si necesita guardar o consultar algo nuevo**, añade un **puerto** en `core/application/ports/index.ts`, y un adaptador en `infrastructure/persistence` **y** `infrastructure/prisma` (y la tabla en `schema.prisma`).
3. **Escribe el caso de uso** en `core/application/...` (qué se puede hacer).
4. **Enchúfalo** en `container.ts`.
5. **Expón una ruta** en `src/app/api/v1/...` (usa `respond`, `publicGet`, `requireAdmin` de `src/lib/http.ts`).
6. **Pantalla pública:** crea la carpeta de la feature en `src/features/site/` y **compón** con piezas de `src/ui/` (no inventes estilos sueltos: usa tokens).
7. **Pantalla de admin:** si es contenido editable, añádelo a `COLLECTIONS` (`domain/content/collections.ts`) y a `COLLECTION_UI` (`features/admin/field-config.ts`): el listado, el editor, publicar/retirar/archivar y el historial salen **gratis**. Añade el enlace en `AdminShell.tsx`.
8. **Si el público lo ve**, añade su proyección en `application/public/public-catalog.ts` con **lista explícita de campos** y revisa que los datos internos queden fuera.
9. **Pruebas** en `tests/` y **actualiza este README** (secciones afectadas + [Registro de cambios](#22-registro-de-cambios)).

**Cómo añadir un campo a un producto (ejemplo corto):**
1. `entities.ts` → añade el campo al schema del producto (con valor por defecto).
2. `field-config.ts` → añade una línea con su control en el formulario.
3. `public-catalog.ts` → si debe verse en la web, añádelo al DTO (`dto.ts`) y a la proyección.
4. Muéstralo en la ficha (`app/(site)/productos/[slug]/page.tsx`).

**Cómo añadir un componente visual nuevo:** créalo en `ui/primitives` (si es simple) o `ui/composed` (si agrupa piezas), con su `.module.css` leyendo **solo** variables de `ui/theme`. Si necesita estado, márcalo `"use client"` y no lo uses con notación de punto desde un componente de servidor.

**Cómo añadir un tema:** bloque `[data-theme="nombre"]` en `themes.css` con solo los tokens que cambian.

---

## 16. Reglas de trabajo con IA y cómo llevarlas a otro ordenador

El proyecto incluye **archivos de instrucciones** que las IAs leen automáticamente al abrir un chat o agente:

| Archivo | Lo lee |
|---|---|
| `AGENTS.md` | OpenAI **Codex**, agentes de Copilot y la mayoría de agentes modernos. |
| `.github/copilot-instructions.md` | **GitHub Copilot Chat** en VS Code. |

Ambos contienen **las mismas reglas** (resumen):
1. Mantener este **README.md actualizado tras cada cambio**.
2. Seguir **estructura modular y composed components** al crear features.
3. **Explicar como a un no-programador**.
4. **Interpretar** las peticiones aunque estén escritas sin terminología técnica.
5. Cuidar la **integridad total del sistema** y **proponer mejoras** para que tú elijas, explicadas con claridad.

**Para llevarlo a otro ordenador:** sube el proyecto a Git (estos archivos van incluidos) y, en el otro equipo, `git clone` + `npm install`. Cualquier chat/agente que abras allí aplicará las reglas solo. Si una herramienta no las detecta, di al inicio: *"lee AGENTS.md y sigue sus reglas"*.

> Si cambias las reglas, edita **los dos archivos** para que no se desincronicen.

### Guardar en Git (primera vez)
```bash
git init
git add .
git commit -m "Proyecto inicial Wood Origen"
git remote add origin <URL-de-tu-repo>
git push -u origin main
```
`data/`, `.env.local`, `node_modules/` y bases de datos locales **no se suben** (están en `.gitignore`).

---

## 17. Pruebas automáticas

`npm test` ejecuta `tests/core.test.ts` (11 pruebas). Comprueban:
- **Privacidad:** ninguna respuesta pública contiene datos internos.
- Solo salen **variantes autorizadas** y los **filtros** son reales.
- Editar un borrador **no cambia** lo público hasta publicar; cambiar un **coste interno** no altera el **precio público**.
- **Conflicto de ediciones**, **redirección** de slugs antiguos y contenido retirado.
- No se publica con **relaciones sin publicar**; no se retira una categoría en uso.
- **Precios** inválidos rechazados.
- **Solicitudes**: estimación 25 m² × 39 € = 975 €, sin duplicar por reintento, IDs inexistentes rechazados, honeypot, límite de envíos.
- **Imágenes**: se valida la firma real y el tamaño.

También se ha verificado a mano el flujo completo en el navegador (login, crear, publicar, subir imagen, enviar solicitud).

---

## 18. Publicar la web en internet (despliegue)

Opciones habituales: **Vercel**, un servidor propio (Node 22) o un contenedor.

Pasos mínimos:
1. Configura las variables de la [sección 14](#14-variables-de-configuración-env) en el hosting (**obligatorio**: `SESSION_SECRET`, `ADMIN_PASSWORD`, `SITE_URL`).
2. **Usa base de datos** (`DATA_PROVIDER=prisma`, PostgreSQL) — el modo JSON es solo para desarrollo/una máquina.
3. **Imágenes:** usa un almacenamiento persistente (S3/R2) o un disco persistente; el modo disco local no sirve en hostings "sin servidor" (Vercel).
4. `npm run build` y `npm run start`.
5. `USE_MOCK_DATA=false` y crea el contenido real desde el admin (empieza por **Empresa y portada**).

⚠ Con el modo JSON: un solo proceso, sin escrituras simultáneas desde varias máquinas.

---

## 19. Problemas frecuentes

| Síntoma | Causa y solución |
|---|---|
| `npm` no se reconoce | Falta instalar Node.js o reabrir la terminal. |
| El puerto 3000 está ocupado | Cierra el otro programa o ejecuta `npm run dev -- -p 3001`. |
| No puedo entrar al admin en producción | Falta `ADMIN_PASSWORD` o `SESSION_SECRET` (por seguridad el admin se desactiva). |
| Publiqué y no veo el cambio | Comprueba que pulsaste **Publicar** (no solo "Guardar borrador") y que no hay mensajes en rojo (relaciones sin publicar). Recarga con Ctrl+F5. |
| "El registro fue modificado por otra persona" | Alguien (o tú en otra pestaña) guardó antes. Recarga la página y reaplica tus cambios. |
| No se puede borrar una imagen | Está en uso; quítala de los contenidos que la usan primero. |
| No se puede retirar una categoría | Tiene productos publicados; retira o mueve los productos antes. |
| Quiero empezar de cero | Para el servidor y borra la carpeta `data/` (modo JSON) o vacía la base de datos. |
| Error de Prisma al arrancar con `prisma` | Ejecuta `npm run db:generate` y `npm run db:push`; revisa `DATABASE_URL`. |
| Muchas peticiones → "Demasiadas solicitudes" | Límite antispam (5 cada 10 min). Se reinicia al reiniciar el servidor. |

---

## 20. Estado actual: qué está hecho y qué falta

### ✅ Implementado y verificado (Fase 1 - Fundación del Ecosistema)

#### Núcleo de datos y arquitectura
- **Catálogo versionado:** borrador ≠ publicado independientemente; 7 colecciones editoriales.
- **Integridad:** validación Zod, relaciones entre contenidos, slugHistory (301 automáticos).
- **Privacidad de datos:** `costPrice`, `supplier`, notas **nunca** expuestos; proyección explícita en `public-catalog.ts`.
- **Base de datos dual:** Neon PostgreSQL en Vercel, SQLite en desarrollo; `configure-prisma-provider.js` automático.
- **Adaptadores intercambiables:** Hexagonal (dominio ← aplicación ← infraestructura).

#### Web pública comercial (lo que ven los clientes)
- Portada, catálogo (productos, servicios, proyectos), FAQ, páginas, contacto.
- Filtros, orden, paginación reales.
- SEO dinámico: robots.txt, sitemap.xml, JSON-LD estructurado.
- Sistema de diseño: tokens CSS, componentes primitivos/compuestos, 3 temas.

#### CMS (Gestión comercial web)
- Editor genérico: borrador → guardar → validar → publicar → retirar → archivar.
- Ediciones simultáneas (optimistic locking, `revision`).
- Historial y auditoría (AuditEntry).
- Biblioteca de imágenes, subida segura, validación.

#### Solicitudes de clientes
- Formulario unificado (contacto, presupuesto, muestra).
- Idempotencia, antispam (5/10 min), honeypot.
- Estimación en backend, bandeja de gestión en admin.

#### Verificación
- **11 pruebas:** privacidad, versioning, conflictos, integridad, antispam.
- **Build:** 51 rutas sin errores; TypeScript limpio.
- **BD:** tests pasan con SQLite y PostgreSQL.

---

### ⏳ Implementado sin verificar aún

- Scripts de migración desde datos locales a PostgreSQL.
- Carga de datos desde Excel (fase beta).
- Webhooks para sincronización futura.

---

### 🛠️ Próximas fases de desarrollo (ver [`docs/04_ROADMAP.md`](docs/04_ROADMAP.md))

**Fase 2 (Dic 2026 - Importación Excel):**
- Importar productos/materiales desde hoja de cálculo.
- Validación de lote, preview, mapeo dinámico.

**Fase 3 (Ene 2027 - Mi Taller Fase 1):**
- Módulo base: clientes, presupuestos, trabajos, calendario.
- Gestión de materiales, proveedores, compras.
- Contabilidad simplificada (ingresos, gastos, cobros).
- Integración con CMS: solicitud web → presupuesto.

**Fase 4 (Feb-Mar 2027 - Mi Taller Fase 2):**
- Rentabilidad, análisis por producto/servicio.
- Servicios recurrentes (mantenimiento).
- Dashboard ejecutivo.
- Webhooks bidireccionales CMS ↔ Mi Taller.

**Fase 5 (Abr 2027 - Avanzado):**
- Visor 3D interactivo.
- Configurador paramétrico (material, medidas, acabado → precio dinámico).
- Exportación CADwork (.dwg).

**Fase 6 (May+ 2027 - Escala):**
- Multi-idioma (ES, EN, FR, DE).
- Recomendaciones IA.
- Integración con gestión operativa.

---

### ❌ No implementado aún

- Varios usuarios admin con roles/permisos.
- Previsualización de borradores (sesión).
- Adjuntos en solicitudes.
- Almacenamiento S3; caché distribuida (Redis).
- Optimización automática de imágenes.
- Avisos por email.
- Papelera de imágenes.
- **Módulo Mi Taller completo** (en construcción Fase 3).

---

## 21. Mejoras propuestas (para que elijas)

> **Documentación especializada:** [`docs/README.md`](docs/README.md) contiene arquitectura, catálogo de datos, roadmap, production, integraciones y auditoría completa.

Ordenadas por **impacto en negocio × esfuerzo técnico**. Dime los números que quieras.

### Mejoras en Fase 1 (Web pública + CMS actual)

1. **Notificaciones por email al recibir solicitud** *(alto impacto, bajo esfuerzo).*
   - **Qué es:** Te avisa instantáneamente en tu bandeja en lugar de tener que entrar al panel.
   - **Beneficio:** Responder rápido a presupuestos (mejora conversión).
   - **Esfuerzo:** ~4-6 horas (integración SendGrid, template).
   - **Riesgos:** Ninguno (solo mejora UX admin).
   - **Pregunta:** ¿qué servidor (Gmail, SendGrid, Mailgun)?

2. **Varios usuarios admin con roles** *(alto impacto, medio esfuerzo).*
   - **Qué es:** Tu equipo tiene acceso propio; decides quién publica, quién solo edita borrador, quién ve datos privados.
   - **Beneficio:** Seguridad (fin a compartir contraseña), auditoría por usuario, escalabilidad.
   - **Esfuerzo:** ~8-12 horas (tabla de roles/permisos, middleware).
   - **Riesgos:** Bajo (patrón estándar, tests cubren aislamiento).

3. **Optimización automática de imágenes** *(medio impacto, bajo esfuerzo).*
   - **Qué es:** Fotos pesadas se redimensionan automáticamente al subir.
   - **Beneficio:** Web más rápida = mejor SEO, menos abandono.
   - **Esfuerzo:** ~4 horas (Sharp o Vercel Image Optimization).
   - **Riesgos:** Ninguno (es servicio administrado).

4. **Preview de borradores con sesión** *(medio impacto, medio esfuerzo).*
   - **Qué es:** Ver cómo queda un cambio en la web real antes de publicarlo.
   - **Beneficio:** Evita errores en la web pública.
   - **Esfuerzo:** ~6-8 horas (flag de sesión, rutas preview).
   - **Riesgos:** Bajo (solo visible con sesión).

5. **Adjuntos en solicitudes** *(medio impacto, medio esfuerzo).*
   - **Qué es:** Clientes suben fotos al pedir presupuesto (guardadas privadamente).
   - **Beneficio:** Mejor contexto de solicitudes; facilita presupuestar.
   - **Esfuerzo:** ~6 horas (validación, almacenamiento privado).
   - **Riesgos:** Bajo (almacenamiento aislado; nunca público).

6. **Protección extra del login** *(bajo impacto, bajo esfuerzo).*
   - **Qué es:** Límite de intentos fallidos (3-5 antes de bloquear 15 min); opcional 2FA.
   - **Beneficio:** Previene ataques de fuerza bruta.
   - **Esfuerzo:** ~2-3 horas.
   - **Riesgos:** Ninguno.

7. **Caché inteligente + CDN headers** *(medio impacto, bajo esfuerzo).*
   - **Qué es:** Contenido se carga desde servidor más cercano; se revalida automáticamente al actualizar.
   - **Beneficio:** Velocidad global (ES, países), mejor SEO.
   - **Esfuerzo:** ~2 horas (config Vercel).
   - **Riesgos:** Ninguno (con stale-while-revalidate es transparent).

8. **Dashboard de estadísticas** *(bajo impacto, medio esfuerzo).*
   - **Qué es:** Gráficas de solicitudes, visitantes, productos más visto.
   - **Beneficio:** Entender qué funciona.
   - **Esfuerzo:** ~6-8 horas (Vercel Analytics + dashboard).
   - **Riesgos:** Ninguno.

### Mejoras futuras por fase

**Fase 2 (Dic 2026):** Importador Excel → validación lote → preview.

**Fase 3 (Ene 2027):** Módulo Mi Taller + webhooks CMS ↔ Taller.

**Fases 4-6:** Visor 3D, configurador, CADwork, multi-idioma, IA.

---

## 22. Registro de cambios

> Añade una línea nueva aquí **en cada cambio** (lo más reciente arriba).

| Fecha | Cambio |
|---|---|
| 2026-12-03 | 🎯 **DECISIÓN ESTRATÉGICA: WOOD ORIGEN + Mi Taller integrados.** Reorientación a plataforma única (no web + admin separadas). Dos entornos: (1) web pública comercial, (2) gestión privada integrada (CMS + Mi Taller). Base de datos compartida PostgreSQL. Modelos conectados (material = presupuesto = proyecto). README sección 1 reescrito. Secciones 6, 20-21 actualizadas. Próximos pasos: AGENTS.md, copilot-instructions.md, arquitectura integrada, roadmap por fases, documento de migración desde ChatGPT. Implementación Mi Taller: Fases 3-4 (Enero+ 2027). |
| 2026-12-02 22:08 | ✅ **Adaptación a PostgreSQL/Vercel completada.** Neon PostgreSQL conectado a Vercel. Prisma reconfigurado con `configure-prisma-provider.js` para usar `sqlite` (dev) o `postgresql` (prod) automáticamente. `.env.local` creado. `npm run db:push` sincroniza BD. 11 tests pasan. Build producción OK (51 rutas). TypeScript sin errores. Documentación: `VERCEL_POSTGRES_SETUP.md` creado (pasos para aplicar migraciones desde Vercel). README actualizado (secciones 20-21). Listo para git push + Vercel deploy. |
| 2026-12-02 | ✅ **Reorganización y ampliación de documentación (Fase Arquitectura).** Creados 5 documentos en `/docs` (Arquitectura, Catálogo Maestro, Producción, Reglas IA, Roadmap, Auditoria, README de /docs). README actualizado (secciones 20-22). Verificado que código vs. documentación coincide. |
| 2026-12-02 | ✅ **Primer deploy a Vercel:** creada carpeta `/public`; fijados errores de tipos Prisma 6 (tipos `InputJsonValue` y `DbNull`); build producción exitoso (21 rutas generadas). |
| 2026-12-02 | README ampliado y detallado; creados `AGENTS.md` y `.github/copilot-instructions.md` con las reglas de trabajo para IAs. |
| 2026-12-02 | Versión inicial: web pública, admin/CMS, API v1, sistema de diseño por tokens, imágenes, solicitudes, adaptadores JSON y Prisma, datos mock aislados, 11 pruebas. |

---

## 23. Glosario

| Término | Significado |
|---|---|
| **Admin / CMS** | Panel para gestionar el contenido sin tocar código. |
| **API** | "Ventanilla" por la que la web y el panel piden y envían datos al backend. |
| **Backend** | La parte que guarda datos y aplica reglas; no se ve. |
| **Borrador / Publicado** | Copia de trabajo / copia que ve el público. |
| **Slug** | La parte de la dirección que identifica un contenido (`iroko` en `/productos/iroko`). |
| **Variante** | Versión de un producto (color, largos…). |
| **Token (de diseño)** | Valor con nombre (p. ej. `--color-brand`) que controla el aspecto. |
| **Composed components** | Componentes que se montan como bloques (`Card` + `Card.Body`…). |
| **Hexagonal** | Arquitectura con "enchufes" (puertos) y "aparatos" (adaptadores) intercambiables. |
| **Puerto / Adaptador** | El enchufe que define el cerebro / el aparato que encaja. |
| **Mock** | Datos de ejemplo, falsos, para probar. |
| **Prisma** | Herramienta para hablar con una base de datos. |
| **Seed** | Carga inicial de datos. |
| **Idempotencia** | Enviar dos veces lo mismo no crea dos registros. |
| **Honeypot** | Campo trampa invisible para detectar robots. |
| **SEO** | Optimización para aparecer en buscadores. |
| **Despliegue** | Publicar el proyecto en internet. |
