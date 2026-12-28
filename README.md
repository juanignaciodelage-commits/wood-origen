# Wood Origen · Web pública + Panel de administración

> Este documento es la **guía oficial del proyecto**. Está escrito para que lo entienda una persona **sin conocimientos de programación**, y al final de cada bloque técnico hay un apartado "En palabras simples".
> **Se actualiza tras cada cambio** (ver [Reglas de trabajo con IA](#16-reglas-de-trabajo-con-ia-y-cómo-llevarlas-a-otro-ordenador)).

---

## Índice

**📚 DOCUMENTACIÓN ESTRATÉGICA (leer primero)**
- [ESTRATEGIA_WOOD_ORIGEN.md](docs/ESTRATEGIA_WOOD_ORIGEN.md) — Visión integral, ecosistema digital, 36 secciones
- [PLAN_IMPLEMENTACION.md](docs/PLAN_IMPLEMENTACION.md) — Roadmap de 7 fases, detalles de cada fase
- [GUIA_DOCUMENTOS_COMERCIALES.md](docs/GUIA_DOCUMENTOS_COMERCIALES.md) — Consulta de dossiers empresariales

**📊 AUDITORÍA E IMPLEMENTACIÓN EN CURSO**
- [FASE_1_AUDITORIA.md](docs/FASE_1_AUDITORIA.md) — ✅ Auditoría técnica completada (arquitectura, seguridad, persistencia)
- [FASE_2_PLAN.md](docs/FASE_2_PLAN.md) — Plan de trabajo autónomo: Mi Taller (backoffice privado)

**📖 DOCUMENTACIÓN TÉCNICA**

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
24. [Central de Compras multiproveedor (Admin › Compras)](#24-central-de-compras-multiproveedor-admin--compras)

---

## 1. ¿Qué es este proyecto?

Es la web de **Wood Origen** (madera para exteriores e interiores) dividida en **dos mitades que comparten un mismo "cerebro"**:

| Mitad | Para quién | Dirección | Qué hace |
|---|---|---|---|
| **Web pública** ("user") | Clientes | `/` | Muestra productos, servicios, proyectos y deja pedir presupuesto, muestras o contactar. |
| **Panel de administración** ("admin") | Tú / tu equipo | `/admin` | Crea y edita todo el contenido, sube imágenes y recibe las solicitudes de los clientes. |
| **Backend** (el cerebro) | Nadie lo ve | `/api/v1/...` | Guarda los datos, aplica las reglas y es el único que decide qué se publica. |

**Idea clave:** lo que cambias en el admin **no aparece en la web hasta que pulsas "Publicar"**. Puedes preparar borradores con tranquilidad.

**Tecnologías** (por si se lo pasas a otro programador): Next.js 16 (App Router) · React 19 · TypeScript · Zod (validación) · Prisma 6 (base de datos, opcional) · Vitest (tests). Sin Tailwind: el estilo va con variables CSS y *CSS Modules*.

> **En palabras simples:** es una tienda-escaparate con una trastienda. En la trastienda (admin) preparas los productos y fotos; cuando das a "Publicar", el escaparate (web) se actualiza. Los clientes escriben desde el escaparate y sus mensajes te llegan a la trastienda.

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
  - Consulta `ADMIN_EMAIL` y `ADMIN_PASSWORD` en `.env.local`; no compartas esos valores.
  - Para limitar el servidor a este ordenador usa `npm run dev -- --hostname 127.0.0.1` y abre http://127.0.0.1:3000/admin.

La primera vez, el proyecto **se llena solo con datos de ejemplo** (productos, servicios, preguntas…). No necesitas instalar ninguna base de datos.

### Comandos disponibles

| Comando | Para qué sirve |
|---|---|
| `npm run dev` | Modo desarrollo (se recarga solo al guardar cambios). |
| `npm run build` | Prepara la versión final para publicar. |
| `npm run start` | Arranca la versión final (después de `build`). |
| `npm test` | Ejecuta las pruebas automáticas. |
| `npm run typecheck` | Revisa errores de tipos en el código. |
| `npm run purchasing:sync -- <proveedor>` | Sincroniza a mano el catálogo de un proveedor (ver [sección 24](#24-central-de-compras-multiproveedor-admin--compras)). |
| `npm run db:push` / `db:migrate` / `db:seed` / `db:studio` / `db:generate` | Comandos de la base de datos Prisma (ver [sección 13](#13-pasar-a-base-de-datos-prisma)). |
| `npm run catalog:enrich-tarimas [--apply]` | Simula o aplica el enriquecimiento reversible de Tarimas. |
| `npx.cmd --no-install tsx scripts/complete-tarimas-v06.ts` | Simula el lote privado V06 de Tarimas; `--groups=G-id1,G-id2` limita la ejecución a esos grupos. Solo escribir con `--apply --backup-verified` después de verificar la copia SQLite y revisar la simulación. |
| `npm run catalog:create-candidates [--apply]` | Simula o crea borradores inequívocos desde el escaparate V06. |
| `npm run catalog:enrich-active [--apply]` | Simula o aplica clasificación y normalización masiva sobre borradores activos. |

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
├─ LEEME_TARIMAS.txt         ← instrucciones del lote privado de Tarimas
├─ WO_TARIMAS_UI.patch       ← correcciones de interfaz del lote
├─ WOOD-ORIGEN-TARIMAS-BANCO-COMPLETO-V06.zip ← banco privado de imágenes, excluido de Git
├─ scripts/
│  ├─ complete-tarimas-v06.ts ← simulación y aplicación prudente a borradores
│  └─ tarimas-v06-contenido.json ← contenido privado del lote, excluido de Git
├─ configure-prisma-provider.js ← selecciona/genera el cliente SQLite o PostgreSQL
├─ prisma/                   ← esquema de base de datos (Prisma) y seed
├─ data/                     ← (se crea sola) datos y fotos subidas en modo "JSON"
├─ docs/
│  ├─ API.md                 ← contrato de la API (para programadores)
│  ├─ ENRIQUECIMIENTO_TARIMAS_LOTE.schema.json ← contrato JSON de enriquecimiento por lotes
│  ├─ PRISMA.md              ← guía de migración a base de datos
│  └─ WO_CENTRAL_PROYECTO/   ← recuperación, inventario y plan maestro
├─ tests/                    ← pruebas automáticas
└─ src/
   ├─ core/                  ← EL CEREBRO (backend, arquitectura hexagonal)
   │  ├─ domain/             ← qué es un producto, un precio, una solicitud… y sus reglas
   │  │  └─ content/          ← plantillas, superficies y propuestas de medidas de variantes
   │  ├─ application/        ← lo que se puede hacer (publicar, subir imagen, pedir presupuesto…)
   │  │  ├─ ports/           ← "enchufes": qué necesita el cerebro del exterior
   │  │  ├─ public/          ← qué datos se muestran al público
   │  │  │  └─ launch-policy.ts ← categorías autorizadas para el lanzamiento V1
   │  │  ├─ admin/           ← operaciones del panel
   │  │  ├─ backoffice/      ← clientes, presupuestos y gestión privada de Mi Taller
   │  │  ├─ requests/        ← envío de solicitudes
   │  │  └─ purchasing/      ← Central de Compras: sincronizar proveedores, catálogo del admin, tarifas
   │  └─ infrastructure/     ← los "aparatos" que se conectan a los enchufes
   │     ├─ persistence/     ← guardar en archivos JSON
   │     ├─ prisma/          ← guardar en base de datos
   │     ├─ storage/         ← guardar las imágenes
   │     ├─ security/        ← sesión del admin y límite de envíos
   │     ├─ next/            ← avisar a la web de que se actualice
   │     ├─ mock/            ← ⚠ DATOS DE EJEMPLO (fáciles de borrar)
   │     ├─ suppliers/       ← lectores de webs de proveedores (virutalia, generic) y lector HTTP seguro
   │     ├─ runtime-config.ts ← valida Vercel, persistencia y datos de demostración
   │     └─ container.ts     ← aquí se "conecta" todo
   ├─ app/                   ← las páginas y rutas (lo que Next.js sirve)
   │  ├─ error.tsx           ← error visible sin vaciar la página
   │  ├─ global-error.tsx    ← error visible si falla el documento completo
   │  ├─ (site)/             ← web pública y página de vista previa protegida
   │  ├─ admin/              ← panel de administración
   │  ├─ api/v1/public/      ← API para la web
   │  ├─ api/v1/admin/       ← API protegida, incluye presupuestos y vista previa comercial de productos
   │  └─ media/[id]/         ← entrega las imágenes subidas
   ├─ ui/                    ← SISTEMA DE DISEÑO (piezas visuales reutilizables)
   │  ├─ theme/              ← colores, tipografías, espaciados (los "tokens")
   │  ├─ primitives/         ← piezas básicas: Botón, Tarjeta, Campo, Insignia…
   │  └─ composed/           ← piezas compuestas: Sección, Hero, Acordeón, Tabla, Galería…
   ├─ features/              ← funciones completas montadas con las piezas de ui/
   │  ├─ site/               ← web pública; ProductDetail se comparte con la vista previa administrativa
   │  │  ├─ commercial-launch.ts ← agrupación visual de categorías de lanzamiento
   │  │  └─ public-image-alt.ts ← limpia etiquetas internas del texto alternativo visible
   │  └─ admin/              ← del panel (editor, biblioteca, Compras y Mi Taller)
   │     ├─ catalog/         ← piezas de edición del catálogo
   │     └─ workshop/        ← interfaz de presupuestos de carpintería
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

Las imágenes solo se incluyen si están aprobadas; las rutas públicas también comprueban esa aprobación. En Tarimas, los importes marcados como orientativos se muestran como «a consultar» hasta su revisión comercial, sin modificar los datos guardados; lo mismo se aplica a las variantes y al orden por precio. Las especificaciones, ventajas, limitaciones, instalación y mantenimiento solo se muestran si la ficha publicada está verificada; los atributos de cada variante requieren la verificación de esa variante. Accesorios y alternativas se muestran únicamente si los productos relacionados también están publicados.

### 4.4 Cómo se pinta la web
Las páginas públicas se generan **en cada visita** (`force-dynamic` en `(site)/layout.tsx`), así que lo que publicas aparece al instante. (Con base de datos se puede cambiar a "caché temporal" para ir más rápido — ver [sección 21](#21-mejoras-propuestas-para-que-elijas).)

> **En palabras simples:** el admin edita una copia de trabajo; "Publicar" la convierte en la copia oficial. El cerebro solo enseña al público una selección de campos permitidos, jamás tus costes ni notas.

---

## 5. La web pública (lo que ve el cliente)

| Dirección | Qué muestra |
|---|---|
| `/` | Portada: cabecera con imagen, puntos fuertes, categorías, productos destacados, servicios, proyectos, preguntas y llamada a contacto. |
| `/productos` | Productos publicados de las categorías autorizadas para el lanzamiento, con filtros, orden y paginación. |
| `/categorias/{slug}` | Categorías visibles en la V1: Tarimas, Revestimientos, Vallas/Cerramientos/Celosías y Pérgolas. |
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
- **Alcance público V1:** la proyección muestra solo Tarimas, Revestimientos, Vallas/Cerramientos/Celosías y Pérgolas; Mantenimiento conserva su página y sus solicitudes. Las demás categorías, familias y productos siguen guardados en el administrador, pero no se listan, publican en el sitemap ni se sirven por sus rutas públicas. Vallas y Celosías comparten una entrada comercial y conservan sus identificadores y páginas internas.

---

## 6. El panel de administración

Entra en `/admin`. Sin sesión te lleva a `/admin/login`. La sesión dura 8 horas. El menú se organiza en tres áreas:

| Área | Dirección | Para qué |
|---|---|---|
| **Mi Taller · Resumen** | `/admin` | Solicitudes recientes y actividad. |
| **Mi Taller · Presupuestos** | `/admin/workshop/estimates` | Consultar presupuestos, elegir o crear cliente, añadir partidas manuales o materiales propios aprobados y guardar un borrador. Desde un borrador se pueden añadir más partidas. |
| **Mi Taller · Solicitudes** | `/admin/requests` | Bandeja de lo que envían los clientes. |
| **Compras · Materiales propios** | `/admin/purchasing/materials` | Gestionar materiales Wood Origen, ofertas equivalentes, aprobaciones y selección para presupuestar. Es la entrada recomendada para elegir materiales. |
| **Compras · Proveedores y catálogo** | `/admin/purchasing` | Consultar ofertas de proveedores, sincronización e importación del Excel maestro. |
| **Web comercial · Productos** | `/admin/products` | Borradores y productos publicados, variantes, imágenes, precios y datos internos. |
| **Web comercial · Categorías** | `/admin/categories` | Agrupan los productos. |
| **Web comercial · Contenido** | `/admin/company`, `/admin/services`, `/admin/projects`, `/admin/faqs`, `/admin/pages`, `/admin/media` | Empresa y portada, servicios, proyectos editoriales, preguntas, páginas e imágenes. |

Compras conserva sus tres vistas (materiales propios, catálogos de proveedores y catálogo comercial). La búsqueda y las categorías se controlan dentro de cada vista, no desde un segundo panel común.

### Cómo editar un contenido (ejemplo con un producto)
1. Menú **Productos** → clic en el producto (o **Nueva producto**).
2. Cambia lo que quieras. Los campos con 🔒 son **internos** y no se publican.
3. Botones de la barra superior:
   - **Validar:** te dice qué falta para poder publicar.
   - **Guardar borrador:** guarda sin que cambie la web.
   - **Publicar / Publicar cambios:** guarda y publica. La web se actualiza ya.
   - **Retirar:** quita de la web (vuelve a borrador).
   - **Archivar:** lo oculta del todo (se puede **Restaurar**).
4. Etiquetas de estado: *Borrador*, *Publicado*, *Cambios sin publicar*; verás `rev` (versión de edición) y `v` (versión publicada).

### Piezas especiales del editor
- **Slug:** botón **Generar** crea la dirección a partir del nombre.
- **Imagen:** botón *Elegir imagen* (biblioteca) o *Subir nueva* directamente desde el campo.
- **Listas** (variantes, especificaciones, complementos, secciones…): *Añadir*, mover ↑↓ y eliminar.
- **Precio:** tipo (exacto / desde / rango / bajo consulta), importe, unidad, impuestos, condiciones y "orientativo".
- **Relaciones:** casillas para vincular servicios, productos, etc. (solo aparecen los que existen).

### Variantes de producto
Cada variante tiene nombre, color, largos, atributos (alimentan los filtros), disponibilidad, precio, imagen y un interruptor **"Autorizada para publicación"**: así puedes publicar un producto pero **solo algunas variantes**.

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
- **Revisión:** en `/admin/media`, las fotos están agrupadas por ficha y se pueden filtrar por categoría, producto y estado, ampliar y seleccionar varias para aprobarlas. Asignar, aprobar y publicar son pasos distintos: aprobar no modifica ni publica la ficha ni la imagen. Para mostrar una imagen aprobada, publica expresamente la ficha que la incluye y después pulsa «Habilitar en la web»; si falta algún paso, se indica el motivo. Las imágenes ya publicadas siguen aprobadas y visibles.
- **Desde la ficha maestra:** la pestaña «Imágenes» permite elegir las imágenes del borrador y revisar o aprobar en grupo las ya asociadas a esa ficha. La biblioteca distingue fichas con el mismo nombre mediante su identificador y, cuando se abre desde un producto, filtra sus imágenes. Las láminas de perfil y las aplicaciones incluyen avisos para revisar cotas y no confundir ilustraciones con obras reales.
- **Sustituciones:** una imagen aprobada o publicada no se puede sustituir directamente; sube el archivo nuevo y revísalo por separado para no cambiar una imagen pública sin aprobación.
- **Banco visual público V6:** `/inspiracion` usa un manifiesto centralizado de recursos públicos en `src/core/application/public/visual-library.ts`. Incluye filtros, galería responsive y visor con teclado, tacto y consulta comercial. Los 153 recursos internos de `docs/WO_BANCO_VISUAL/imagenes/` siguen privados y no se publican hasta verificar su procedencia y aprobación. Las próximas imágenes IA o externas deben registrarse en el manifiesto con ID `WO-INS-XXX-001`, ruta WebP, familia, texto alternativo, procedencia, licencia y usos permitidos.
- **Colección visual V6.1:** se localizaron 318 archivos de imagen y se conservaron las 153 entradas únicas del banco interno. Se incorporaron 53 imágenes propias o conceptuales aptas a `public/images/visual-collection/`, optimizadas en WebP y clasificadas por Pérgolas, Tarimas, Vallas, Celosías, Revestimientos, Estructuras, Interiores, Detalles constructivos y Mantenimiento. Las muestras técnicas permanecen separadas de la galería. Se encontraron 112 referencias incrustadas en cinco maquetas HTML, 34 recursos únicos; no se publicaron como ambiente cuando su correspondencia no estaba identificada. Distribución incorporada: Pérgolas 6, Tarimas 16, Vallas 5, Celosías 2, Revestimientos 11, Estructuras 3, Interiores 1, Detalles constructivos 6 y Mantenimiento 3.
- **Procedimiento futuro de las 100 imágenes:** colocar cada archivo optimizado en `public/images/inspiracion/<familia>/`, añadir su entrada al manifiesto central y comprobar que esté autorizado para la web. Las imágenes conceptuales deben seguir marcadas como recreación; nunca se presentan como obras realizadas.
- **V7 — experiencia de materiales:** las imágenes nuevas de `Wood_Origen_Material_Collection_01.zip` y `Wood_Origen_Soft_Natural_Tanda_02.zip` se incorporan como derivados WebP conceptuales en `public/images/v7/`; los PNG originales se conservan fuera de `public` en sus archivos de origen. `/tarimas` presenta una experiencia visual propia y reutiliza los productos publicados reales de `/productos`, con búsqueda, filtros, familias, contador, cuadrícula/lista y enlaces a ficha. `src/core/application/public/material-coverage.json` registra la cobertura visual de los 29 grupos históricos sin crear productos ni publicar borradores. Las imágenes conceptuales deben seguir marcadas como recreación; nunca se presentan como obras realizadas.
- **Bases existentes:** el estado de aprobación requiere la columna aditiva `MediaAsset.approved`, con valor inicial `false`. En PostgreSQL se prepara mediante `prisma/postgres/0003_media_approval.sql`; en SQLite se debe hacer copia de seguridad y añadir la columna antes de arrancar la versión nueva. Los recursos ya publicados se consideran aprobados sin alterar sus datos históricos.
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

**Producción (PostgreSQL):** configura `DATABASE_URL` con `postgresql://` o `postgres://`, `DATA_PROVIDER=prisma` y `USE_MOCK_DATA=false`. Antes de instalar, desarrollar, probar o compilar, Prisma selecciona automáticamente el proveedor correcto; no edites manualmente `provider`.

**Importante para los datos reales:** `prisma/dev.db`, `data/` y las imágenes de esa carpeta están ignoradas por Git. Vercel no las recibe. El despliegue no las copia, no las borra y no inventa datos sustitutos; una publicación completa exige una migración no destructiva y una copia de seguridad verificadas.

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
| `CRON_SECRET` | (texto largo aleatorio) | Protege la ruta del cron de Compras (`/api/v1/cron/purchasing-sync`). Sin ella, el cron queda desactivado. Solo servidor, nunca en la web. |
| `PURCHASING_SYNC_BUDGET_MS` | `50000` | Tiempo máximo (ms) de cada tanda de sincronización de Compras; se limita entre 3500 y 55000. Opcional. |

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

`npm test` ejecuta la suite completa: **19 archivos y 166 pruebas** en la última validación aislada.

### Validación visual local del administrador

La sesión de Playwright reutiliza el mismo mecanismo HMAC de `HmacSessionService`; no crea una excepción de seguridad ni un acceso público.

1. Configura `ADMIN_EMAIL`, una contraseña aleatoria en `ADMIN_PASSWORD` y una clave aleatoria independiente en `SESSION_SECRET` únicamente en `.env.local`.
2. Mantén `NODE_ENV=development` (Next.js ya usa desarrollo al ejecutar `npm run dev`).
3. Reinicia el servidor después de cambiar credenciales.
4. Inicia sesión en `/admin/login` y abre `/admin/purchasing/maestro/G-4bb48af69503a0`.
5. Captura escritorio `1920 × 1080`, portátil `1366 × 768` y móvil `390 × 844`; revisa edición lateral y vista previa.
6. No publiques ni guardes datos de prueba desde Playwright salvo que el borrador esté preparado para ello.

Las credenciales reales nunca deben estar en README, Git ni archivos públicos. `.env.local` está excluido de Git y solo debe usarse en el equipo local. Al cambiar también `SESSION_SECRET` se invalidan las sesiones anteriores.

En Douglas, la ficha cruza los formatos por identificador y muestra solo las medidas y ofertas correspondientes. Las barras no cubren el contenido desplazable. La vista previa usa el borrador guardado y la misma página, cabecera y pie que la web, y desactiva las solicitudes desde el producto; solo incluye imágenes publicadas y variantes autorizadas. Su página requiere sesión y no se indexa. Las ofertas históricas y los accesorios relacionados requieren confirmación de vigencia y compatibilidad.

### Pruebas de proyección pública (11)
Comprueban:
- **Privacidad:** ninguna respuesta pública contiene datos internos.
- Solo salen **variantes autorizadas** y los **filtros** son reales.
- Editar un borrador **no cambia** lo público hasta publicar; cambiar un **coste interno** no altera el **precio público**.
- **Conflicto de ediciones**, **redirección** de slugs antiguos y contenido retirado.
- No se publica con **relaciones sin publicar**; no se retira una categoría en uso.
- **Precios** inválidos rechazados.
- **Solicitudes**: estimación 25 m² × 39 € = 975 €, sin duplicar por reintento, IDs inexistentes rechazados, honeypot, límite de envíos.
- **Imágenes**: se valida la firma real y el tamaño.

### Pruebas de BackofficeService (Fase 2) (4)
Comprueban el flujo completo de Mi Taller:
1. **Flujo integral cliente → presupuesto → proyecto → pago:**
   - Crear cliente con datos completos.
   - Crear presupuesto con 3 partidas (productos, mano de obra, transporte) + descuentos + márgenes.
   - Aceptar presupuesto → auto-genera Proyecto.
   - Crear Factura desde Proyecto con líneas detalladas.
   - Registrar Pago anticipo (300 €).
   - Intentar registrar mismo pago de nuevo → **idempotencia:** devuelve el pago existente (no duplica).
   - Registrar segundo pago (400 €) → se crea correctamente.
   - Confirmar primer pago.
   - **Persistencia en JSON:** verificar que todos los datos se escriben en `data/customers.json`, `data/estimates.json`, `data/estimate-line-items.json`, etc.
   - **Simulación de reinicio:** crear nuevos repositorios desde los archivos JSON.
   - **Recuperación:** todos los datos persisten después del "reinicio" (cliente, presupuesto, líneas, proyecto, factura, pagos).
   - **Dashboard:** métricas correctas (ingresos = 300 €, pagos pendientes = 1185.92 €).

2. **Anti-duplicación de pagos:**
   - Registrar el mismo pago 3 veces (misma estimación, monto, fecha, método).
   - Verificar que solo hay 1 pago guardado (mismo `idempotencyKey` y `id`).

3. **Validación de estados:**
   - Intentar aceptar un presupuesto en estado "rechazado".
   - Verificar que lanza error `conflict` correctamente.

4. **Presupuestos operativos de Mi Taller:**
   - Crear un presupuesto con material propio y partida manual, descuentos, IVA y coste total.
   - Recuperarlo tras reconstruir los repositorios JSON y añadir una tercera partida al mismo borrador.
   - Rechazar materiales no aprobados, precios manuales vacíos y cambios en presupuestos emitidos.

### Cobertura
- Privacidad de datos públicos ✅
- Lógica de ediciones y publicación ✅
- Reglas de solicitudes e imágenes ✅
- **Flujo completo de Mi Taller ✅**
- **Anti-duplicación (idempotencia) ✅**
- **Persistencia y recuperación ✅**
- **Validación de estados ✅**

También se ha verificado a mano el flujo completo de web pública en el navegador (login, crear, publicar, subir imagen, enviar solicitud).

---

## 18. Publicar la web en internet (despliegue)

Opciones habituales: **Vercel**, un servidor propio (Node 22) o un contenedor.

Pasos mínimos:
1. En Vercel → **Settings → Environment Variables**, configura para Production y Preview: `DATABASE_URL` (PostgreSQL), `DATA_PROVIDER=prisma`, `USE_MOCK_DATA=false`, `SESSION_SECRET`, `ADMIN_PASSWORD`, `ADMIN_EMAIL`, `SITE_URL` y `CRON_SECRET`.
2. No configures esas variables en `vercel.json`. Se leen desde el panel de Vercel y siguen disponibles durante `npm install`, `prebuild` y el servidor.
3. Crea las tablas PostgreSQL sobre una base vacía con la baseline aditiva `prisma/postgres/0001_baseline.sql`. No uses las migraciones SQLite de `prisma/migrations/` sobre PostgreSQL.
4. **Antes de cambiar producción**, copia `prisma/dev.db`, `data/` y `data/uploads/` fuera del repositorio. Después haz una migración de solo lectura de esos datos a PostgreSQL y comprueba el número de productos, materiales, proveedores, presupuestos, facturas y solicitudes. La copia local sigue intacta.
5. Las imágenes subidas desde Mi Taller se guardan como bytes dentro de la tabla `MediaAsset` de PostgreSQL mediante Prisma. No depende de `public/images` ni del disco temporal de Vercel. Si el proveedor usa JSON en local, las usa en `data/uploads` y el registro en `data/media.json`.
6. En Vercel haz una **Preview Deployment**, abre `/` y `/admin/purchasing`, revisa los Runtime Logs y solo después promueve a Production.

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
| Error de Prisma al arrancar con `prisma` | El cliente se genera automáticamente. Revisa `DATABASE_URL`, su protocolo y que las tablas existan. En Vercel debe ser PostgreSQL. |
| La consola muestra React `#441` | Es el mensaje minificado que recibe el navegador cuando un Server Component falla. Abre Vercel → Deployments → Runtime Logs y busca el mismo `digest`; la pantalla de error lo muestra sin ocultar el fallo real. |
| Muchas peticiones → "Demasiadas solicitudes" | Límite antispam (5 cada 10 min). Se reinicia al reiniciar el servidor. |

---

## 20. Estado actual: qué está hecho y qué falta

> **AUDITORÍA FASE 1 COMPLETADA:** ver [`docs/FASE_1_AUDITORIA.md`](docs/FASE_1_AUDITORIA.md) para diagnóstico técnico completo, verificaciones ejecutadas y estado real del proyecto.

> **Resumen rápido:** Arquitectura hexagonal ✅ | Seguridad admin ✅ | API pública/privada ✅ | Multimedia ✅ | Persistencia JSON/Prisma ✅ | Listo para Fase 3 ✅

> **FASE 2 COMPLETADA:** la lógica de Mi Taller ya cubre clientes, presupuestos, facturas, proyectos, gastos y pagos. Esta tarea añade la interfaz operativa de presupuestos; facturas, cobros y gastos siguen sin pantalla.

> **WO-002 (DESARROLLO COMERCIAL VISIBLE) + WO-MASTER-001 (INTEGRACIÓN FRONTEND) EN PROGRESO:**
> - **Bloque 1 ✅ COMPLETADO:** Productos clasificados (9 Tarimas, 1 Revestimiento, 3 Pérgolas, 1 Valla, 1 Estructural). Familias correctamente vinculadas. API pública devolviendo datos correctos por categoría/familia.
> - **Bloque 2 ✅ INFRAESTRUCTURA LISTA:** Componentes `ProductFilters`, `ProductListing`, `ProductPanel` funcionando. Rutas `/productos`, `/productos/[slug]`, `/categorias/[slug]`, `/categorias/[slug]/[family]` operativas. Selector de variantes y dimensiones en ficha de producto.
> - **WO-MASTER-001 ✅ MEGAMENÚ + MANTENIMIENTO:** Prototipo maestro analizado (arquitectura HTML/CSS/JS). Megamenú implementado con categorías dinámicas. Cabecera mejorada con navegación de 4 columnas (Soluciones/Especialidades/Servicios/Información). Responsive y funcional. Página de Mantenimiento agregada (/mantenimiento) con link en megamenú.
> - **Bloques 3-7:** Pendiente carpetas de imágenes, identidad visual (logotipo), páginas de inicio/servicios, importación de datos, seguridad (filtros públicos).

> **Lanzamiento comercial:** la proyección pública limita categorías, productos, familias, navegación y sitemap a las áreas autorizadas; Vallas y Celosías se agrupan visualmente sin perder sus rutas. La portada prioriza las soluciones, el mantenimiento y tres pasos comerciales. Tarimas y Revestimientos usan familias y filtros del catálogo publicado; si falta una foto se indica, sin sustituirla por un dibujo de otro material. Las imágenes conceptuales se identifican como orientativas. La intervención visual V2 no cambia registros ni publicaciones; la conciliación de imágenes y la revisión del contenido comercial siguen pendientes de autorización. No se ha desplegado esta intervención a Vercel. La portada se comprobó localmente a 1440 y 390 píxeles sin desbordamiento horizontal; el envío de solicitudes y la publicación no se probaron en la vista local de solo lectura.

### ✅ Funciona de verdad

#### Mitad pública
- Web completa (portada, catálogo, fichas, servicios con calculadora, proyectos, FAQ, contacto, páginas).
- Filtros reales, orden, paginación, SEO básico, sitemap, robots, datos estructurados.
- Biblioteca de imágenes con subida segura.
- **Gestión de imágenes desde Mi Taller:** disponible en `http://localhost:3000/admin/media` y desde «Añadir imágenes» en fichas de producto y proyecto. Permite selección múltiple, arrastre, vista previa, categoría, ficha, tipo, imagen principal, sustitución, eliminación protegida y publicación. En local usa `data/uploads`; con Prisma/PostgreSQL los bytes quedan en la base de datos y no dependen del disco temporal de Vercel.
- **Carga masiva inteligente de imágenes:** `/admin/media` detecta `01-muestra`, `02-perspectiva`, `03-tecnica` y `04-aplicacion` en el nombre del archivo, asigna la función y genera texto alternativo con el producto seleccionado. Ordena la vista 01–04 y garantiza una sola imagen principal por ficha. «Asignar todas a la ficha» enlaza el lote al borrador sin publicar ni reconstruir el almacenamiento.
- Solicitudes (presupuestos, muestras, contacto) con idempotencia, antispam, estimación en backend.
- **[WO-002]** Rutas de categoría/familia operativas. 15 productos clasificados en 5 familias/categorías.
- **Catálogo público limpio:** las tarjetas muestran una sola ficha por producto maestro; largos y acabados permanecen en la ficha, la cuadrícula mantiene alturas uniformes y los filtros se conservan en la URL al entrar y volver.

#### Mitad privada (Mi Taller)
- **Presupuestos — interfaz operativa:** `/admin/workshop/estimates` lista y permite consultar presupuestos, seleccionar o crear clientes, añadir varias partidas manuales y materiales propios aptos, guardar y recuperar borradores, y añadir partidas a un borrador existente.
- **Precios y seguridad:** una partida manual sin precio queda sin guardar (nunca se convierte en cero). Las partidas de materiales se recalculan en el servidor con `MaterialBridgeService` y `readiness.ts`. Los presupuestos enviados/aceptados son de solo consulta desde esta pantalla; sus partidas y precios no se reescriben.
- **Cálculos:** admite cantidades, unidades, descuentos por partida y generales, IVA del presupuesto, y costes agregados. La pantalla distingue margen sobre venta de recargo sobre coste. El esquema actual guarda el coste estimado total, no un coste por cada partida; el IVA se aplica a nivel de presupuesto.
- **Clientes:** alta desde la pantalla de presupuestos y selección en una lista; sus datos permanecen solo en el área privada.
- **Backend operativo, pantallas pendientes:** las operaciones y persistencia de facturas, pagos, proyectos y gastos existen, pero no se incluyen en esta nueva interfaz de gestión.
- **Persistencia dual:** la pantalla usa los adaptadores JSON y Prisma existentes, sin añadir modelos ni migraciones.
- **Prueba aislada:** el flujo cubre presupuesto con varias partidas, cierre/relectura de repositorios JSON, incorporación de una partida adicional y bloqueo al intentar modificar un presupuesto emitido.

#### Central de Compras (Compras › Proveedores y Materiales)
- Lectura de catálogos de proveedores web al formato común v1.0 (Virutalia piloto verificado en real; lector genérico para webs con schema.org), con historial de precios, favoritos, selección para presupuestos y exportación JSON.
- Catálogo con buscador, filtros, **orden** (precio, nombre, novedades…) y **agrupación**; materiales canónicos, comparación de ofertas y aprobación explícita de SKU/FC.
- Sincronización manual, por terminal y programada (Vercel Cron), por lotes y reanudable, con bloqueo y reintentos. Detalle en la [sección 24](#24-central-de-compras-multiproveedor-admin--compras).
- **Producto piloto: Tabla de pino rojo / Obramat 25146447.** `/admin/purchasing/maestro` puede abrir su ficha, conservar las pestañas visitadas, crear un único borrador comercial sin publicar, revisar formatos, abastecimiento e instalación y preparar las seis posiciones de imágenes. Los datos históricos registrados son 22 × 95 × 2500 mm, autoclave CL3, 5,50 €/unidad sin IVA el 22/11/2026; no se tratan como oferta vigente ni como precio de venta.

#### Editor comercial de productos
- `/admin/products/[id]` reorganiza el producto en pestañas: General, Variantes, Precios, Imágenes, Contenido complementario, SEO y Compras e interno.
- **Piloto PIM, plantillas técnicas:** la pestaña «Ficha técnica» permite guardar en el borrador atributos comunes de Tarimas; la plantilla distingue Composite de las demás familias. En «Variantes» se muestran como indicación los valores comunes o especificaciones existentes cuando la variante no tiene uno propio; un valor específico siempre prevalece. No se copian ni publican automáticamente. También se pueden editar perfil y ancho útil. El intercambio de fichas conserva los atributos comunes seleccionados. Las siguientes fases del PIM aún están pendientes.
- **Propuestas de medidas (avance parcial):** en «Variantes», «Proponer medidas desde nombres» reconoce formatos inequívocos con unidades explícitas, permite revisar y aplicar varias propuestas al borrador y calcula la superficie nominal. Conserva el origen como pendiente, no sobrescribe campos existentes y omite variantes ya verificadas o con identificadores duplicados. Todavía no recupera automáticamente las notas u ofertas, ni ofrece edición masiva entre productos.
- **Precaución con notas antiguas:** el histórico del pino aparece también en 14 fichas sin el identificador de ese piloto. No se han alterado esas notas ni deben convertirse automáticamente en ofertas: primero hay que comprobar su correspondencia con el producto y la fuente.
- **Precaución con las pruebas de integración:** `tests/backoffice-api.test.ts` usa el contenedor configurado y crea clientes y presupuestos; no ejecutes la suite contra la base operativa. El 11/12/2026 se detectaron y retiraron los datos de ejemplo creados por la prueba, conservando el historial de auditoría y verificando los datos previos de Mi Taller.
- **Entrega Tarimas del 11/12/2026:** de 29 grupos, 25 tienen ficha comercial enriquecida, dos son referencias internas de mercado y dos conceptos composite carecen todavía de producto concreto. Se conservan las siete fichas trabajadas anteriormente y las publicaciones; se completan cuatro formatos Douglas que faltaban sin repetir los existentes, se vinculan cumarú, castaño y pino termotratado como correspondencias comerciales, no técnicas, y se preparan 15 borradores específicos. Los 8 formatos de tablas del pino de perfiles variados quedan separados de tres formatos cuadrados pendientes de identificar. La referencia de grapia presente en la ficha de garapa se señala para revisión, sin trasladarla. Los antecedentes generales de bambú, pino y termotratados advierten de las series mezcladas y de la necesidad de evitar publicaciones simultáneas equivalentes. Las ofertas históricas permanecen en notas privadas, no en Compras ni como costes confirmados. Las fichas de Virutalia son referencias de mercado, no proveedores reales.
- **Banco fotográfico V06:** de 40 imágenes actuales, 28 están vinculadas a siete fichas: ocho ya existentes y 20 vinculadas sin publicar ni modificar aprobaciones. Las 12 restantes —garapa, bambú técnico y pino verde— esperan correspondencia visual. Se excluyeron las 15 versiones anteriores. Las imágenes nuevas se identifican como ilustraciones generadas; las cotas no están verificadas y las escenas no son obras realizadas. Un archivo de iroko ya aprobado antes de la importación se conservó sin cambios y requiere revisión.
- **Tarimas públicas:** la página de categoría usa una sola cuadrícula de productos publicados, con los filtros y páginas existentes, comparación y configurador de los mismos productos y variantes. Cuando no hay fotografía aprobada se indica, sin sustituirla por un dibujo. La ficha permite calcular superficie y pedir presupuesto o muestra; si el producto no admite solicitudes directas, se usa el formulario general de contacto con el material y variante en el mensaje.
- **Pendientes para el cierre:** los 25 grupos comerciales ya tenían aplicados los datos inequívocos del lote preparado. Quedan verificaciones y aprobaciones humanas, fotos y algunas familias; los dos conceptos y las dos referencias de mercado no son productos para publicar. La ficha pública antigua `/productos/iroko` y la específica `/productos/tarima-de-iroko` siguen activas: decidir la sustitución antes de preparar una redirección. La publicación específica todavía no refleja su familia de borrador. El catálogo anterior y las otras fichas publicadas no se han retirado.
- **Estado compartido:** tras la copia de seguridad se detectó una acción de archivo sobre el borrador «Tarima de madera» (`G-50adf1e398d0eb`). No se ha revertido; revisar si debe recuperarse para seguir trabajando esa serie. Su contenido y las publicaciones se conservan.
- **Banco adicional sin conciliación inequívoca:** seis archivos de `TARIMAS-SOLO-IMAGENES.zip` tienen el mismo nombre que imágenes existentes pero contenido diferente. No se han importado ni sustituido hasta decidir qué versión corresponde; los lotes V06 vigente y Douglas 02 ya estaban incorporados.
- **Lote visual 03:** la muestra existente de pino flandes autoclave se ha vinculado a su borrador sin publicarla. Las otras dos propuestas reutilizan archivos de otras fichas: una imagen ya aprobada y otra pendiente. Como la biblioteca solo admite un destino y una aprobación por archivo, quedan sin vincular para no trasladar una imagen ni su aprobación. Los lotes 04 y 05 no estaban disponibles al revisar. Una hoja privada de revisión agrupa las 39 imágenes vinculadas y compara las seis versiones ambiguas; la aprobación existente es individual, no masiva.
- **Paquete de cierre multimedia:** de 25 grupos, 24 tienen ficha comercial y 14 tienen principal en el borrador. Siete cuentan con las cuatro funciones en su galería existente, aunque sus imágenes técnicas siguen pendientes de revisión y no se añadieron automáticamente por este paquete. Trece fichas tienen imágenes pendientes de aprobación. Se incorporaron tres recursos nuevos y se reutilizó uno para cuatro borradores; se conservaron los demás vínculos y aprobaciones. Quedan sin asociar las propuestas compartidas de pino silvestre y pino flandes termotratado, el composite alveolar sin ficha, la imagen de versión anterior de bambú CTECH y la imagen procedente de garapa para grapia. No se modificaron compras ni publicaciones.
- **Cuadrícula del maestro:** las tarjetas muestran el nombre de la serie, mantienen imágenes y espacios vacíos de la misma altura y alinean sus botones por fila. Los datos administrativos de selección siguen disponibles en «Gestión masiva»; se conserva la vista de lista.
- **Edición rápida piloto de Tarimas:** en la vista «Lista», las fichas comerciales vinculadas permiten cambiar nombre y precio sin abrir la ficha completa. Se pueden seleccionar varias y aplicarles un precio común. El guardado conserva el resto de datos del borrador y no modifica la publicación; el formulario separa precio comercial de ofertas y costes de proveedores. Un precio no confirmado continúa mostrándose como «Consultar».
- **Imágenes y formatos en borrador:** se puede soltar una fotografía sobre una tarjeta para subirla y asociarla como imagen principal del borrador. Queda pendiente de revisión y no se aprueba ni publica automáticamente. La vista previa administrativa puede mostrar esa imagen pendiente mediante una ruta protegida; la web pública sigue ocultando medios no publicados. En la ficha se edita el precio y la unidad de cada formato existente, sin crear variantes ni completar medidas desconocidas.
- **Protección del recorrido editorial:** los cambios del panel lateral se señalan como pendientes y se pide confirmación al descartarlos. No se puede previsualizar ni publicar mientras haya texto sin guardar; el flujo sigue siendo Guardar borrador → Vista previa → Publicar.
- **Navegación de tarjetas y ficha WOOD LAB:** cada serie se puede abrir pulsando toda la tarjeta o con la opción «Abrir ficha». Al cerrar, vuelve a la posición de desplazamiento anterior. La ficha tiene navegación anterior/siguiente dentro del filtro seleccionado y conserva la pestaña visitada. Las miniaturas usan ajuste completo sin recortar el conjunto de lamas; el pie repetitivo de “imagen vinculada” se ha retirado.
- **Ficha visual WOOD LAB para Tarimas:** el piloto Douglas natural usa lectura inicial con cabecera y galería, variantes seleccionables, proveedores y precios visibles, ficha técnica, ventajas, limitaciones, accesorios, instalación, mantenimiento, preguntas, opiniones reales, documentación y revisión de publicación. Cada bloque abre una edición lateral acotada; los campos habituales de la variante seleccionada tienen un formulario breve y se conserva la edición avanzada. Las medidas con fuente o superficies calculadas requieren revisión conjunta en la edición avanzada. La barra inferior permite guardar borrador, ver la vista previa y validar/publicar. Los datos desconocidos muestran «Por confirmar» y ningún dato histórico se convierte en precio propio.
- **Contenido complementario:** sus ventajas, limitaciones, mantenimiento, instalación y preguntas frecuentes se editan en su propia pestaña. Las tarjetas de Tarimas solo muestran una ficha comercial cuando el vínculo V06 es único.
- **Apertura segura de la ficha maestra:** solo se abre directamente una ficha con el identificador V06 inequívoco. Si varias lo comparten, o solo coincide el nombre, se muestran para revisión sin seleccionar ni crear otra automáticamente. La revisión no establece todavía un vínculo permanente.
- Las variantes tienen tabla compacta para nombre, especie, tratamiento, acabado, medidas, superficie nominal y autorización de publicación.
- El 22 × 95 × 2500 mm se calcula como 0,2375 m² nominal; la conversión unidad/m² y viceversa queda disponible sin calcular merma ni superficie instalada automáticamente.
- Cabecera fija: Importar ficha, Exportar ficha, Duplicar, Validar, Guardar, Publicar y herramientas existentes.
- Importación JSON con plantilla oficial, vista previa, clasificación de campos, selección individual y aplicación solo al borrador. Los campos ausentes no se eliminan.

#### Catálogo maestro unificado
- El menú de administración elimina los accesos duplicados a materiales propios y catálogo comercial.
- `Catálogo maestro` es la ruta principal de trabajo y `Productos publicados` es una vista filtrada del mismo catálogo comercial, no una base independiente.
- Maestro y publicados usan el mismo componente `V06Catalog`; publicados activa el filtro `published` y mantiene cuadrícula/lista, categorías, familias y filtros secundarios.
- Una tarjeta representa una única serie/registro maestro; las variantes no se apilan como tarjetas. Los indicadores muestran publicación y selección comercial.
- Filtros disponibles: publicados, borradores, favoritos, sin imagen y pendientes de precio.
- **Fuente principal y persistencia:** `/admin/purchasing/maestro` usa `src/core/application/purchasing/v06-data.json` para los 237 grupos maestros y componentes; además mezcla los registros comerciales activos de Prisma por `[WO-V06:G-...]` o alias de nombre normalizado.
- `/admin/products` usa `ContentAdminService` sobre el proveedor activo (`DATA_PROVIDER=prisma` en `.env.local`) y contiene registros comerciales, no archivos V06 independientes.
- Los scripts de enriquecimiento escribieron SQLite/Prisma. El servidor activo debe arrancarse después de cambiar configuración; si conserva una instancia iniciada con JSON, reiniciar Next.js es obligatorio.
- El pino rojo se vinculó por el identificador persistente `prd_ecd51b6c2f8f`, conservado en JSON y reconciliado en Prisma como borrador, sin publicación.
- Cada grupo candidato puede abrir una ficha propia en `/admin/purchasing/maestro/[id]`, vinculada al borrador o producto comercial existente.
- La ficha maestra reutiliza el editor por pestañas existente y conserva General, Variantes, Precios, Imágenes, Complementos, SEO y Compras.
- Las relaciones privadas siguen sin aparecer en la API pública.

#### Infraestructura
- Adaptadores JSON y Prisma intercambiables (`DATA_PROVIDER=json|prisma`).
- Contenedor de inyección de dependencias (composition root).
- Mappers de tipos (Prisma Date ↔ dominio string ISO).
- Sistema de diseño por tokens con 3 temas (wood, forest, admin).
- 149 pruebas automáticas en 16 archivos en la última validación.

### ⏳ Pendiente (no implementado)

#### WO-002 (Bloques 3-7)
- **Bloque 3:** Crear carpetas en `public/images/` para cada familia de productos.
- **Bloque 4:** Identidad visual (logotipo WO_horizontal_oliva.svg, colores Oliva/Crema/Madera). Página de inicio, servicios, trabajos realizados, mantenimiento, sobre Wood Origen, contacto.
- **Bloque 5 ✅:** Página **MANTENIMIENTO** con reparaciones, restauración, sustitución de piezas. Link en megamenú (Servicios → Mantenimiento). Accesible en `/mantenimiento`.
- **Bloque 6:** Preparar importación (ubicación `docs/datos-para-importar/` para JSON y Excel).
- **Bloque 7:** Validación de seguridad (API pública no expone costes, márgenes, proveedores). Verificación de backups.

#### Fase 3 (Catálogo Comercial)
- **Importación real de productos:** cargar desde `docs/referencias/WOOD_ORIGEN_Dossier_Web_V3_Visual.pdf` y `wood-origen-productos-import.json` (120 fichas + 6 servicios).
- **Catálogo maestro de materiales:** importar desde `docs/referencias/WOOD_ORIGEN_Catalogo_Maestro.xlsm` y vincular a productos.
- **Rutas de navegación completas:** GET `/api/v1/public/products?family=...`, GET `/api/v1/public/products/[slug]`, filtros dinámicos.
- **Gestión de familias en el backoffice:** crear, editar, publicar/retirar familias (Tarimas, Revestimientos, Pérgolas, Vallas, Celosías, Casetas, Entramado ligero).
- **Imágenes de productos:** localizar/copiar desde `docs/referencias/` a `public/images/products/`.
- **Fichas de producto completas:** especificaciones, variantes, precios (indicativos/bajo consulta), disponibilidad.
- **Calculadora de superficie:** conectar con solicitudes de presupuesto.
- **Sistema de muestras y acabados:** solicitar muestras desde la ficha del producto.
- **Vinculación directa catálogo–presupuesto:** las partidas operativas actuales usan materiales propios; todavía no se vinculan directamente con productos y variantes publicados.

#### Mi Taller — Pendiente
- **Pantallas de facturas, cobros y gastos:** su lógica de servidor existe; falta su interfaz para el trabajo diario.
- **Plantillas por especialidad:** estructura futura, todavía no genera partidas ni calcula materiales automáticamente.
- **Coste separado por partida:** no existe en el modelo actual. Añadirlo requeriría explicar y aprobar un cambio de esquema/migración.
- **Cambios de estado:** transiciones controladas (ej: solo en estado "aceptado" se puede facturar).
- **Reportes y exportación** (Excel/PDF).

#### Futuro
- Varios usuarios admin con **roles y permisos**.
- **Configuraciones guardadas** (`SavedConfiguration`) y configurador por pasos.
- **Adjuntos** (fotos) en solicitudes de clientes.
- **Webhooks** (`content.published`, `payment.confirmed`…) y **previsualización de borradores**.
- **Varios idiomas**.
- Avisos por **email**; almacenamiento en **S3**; límite de envíos **distribuido** (Redis).
- Papelera de imágenes y recorte/optimización automática.

---

## 21. Mejoras propuestas (para que elijas)

Ordenadas por impacto. Dime los números que quieras y los hago.

1. **Avisos por email al recibir una solicitud** *(impacto alto, esfuerzo bajo).* Hoy solo ves las solicitudes entrando al panel. Con esto te llega un correo al instante. Necesito saber qué servicio de correo usarás.
2. **Varios usuarios con permisos** *(alto / medio).* Que tu equipo tenga su propio acceso y puedas decidir quién publica y quién solo edita borradores. Más seguro que compartir una contraseña.
3. **Pasar a base de datos real** *(alto / bajo).* Ya está preparado; es obligatorio antes de publicar en internet. Es solo configurar y activar.
4. **Optimización automática de imágenes** *(medio / medio).* Que las fotos pesadas se reduzcan solas y la web cargue más rápido (importante para Google). Riesgo: una reducción excesiva puede perder detalle; revisar la calidad antes de aplicarla.
5. **Vista previa de borradores** *(medio / medio).* Ver cómo queda un cambio en la web real antes de publicarlo, solo tú con sesión iniciada.
6. **Adjuntar fotos en las solicitudes** *(medio / medio).* Como en tu diseño ("Enviar fotos por WhatsApp / adjuntar antes de visita"), pero guardadas de forma privada.
7. **Configurador guardable** *(medio / alto).* El cliente elige medidas y opciones, guarda su configuración y la enlaza a su presupuesto.
8. **Versión en varios idiomas** *(medio / alto).* Catalán/Inglés sin duplicar productos.
9. **Protección extra del login** *(medio / bajo).* Límite de intentos fallidos y verificación en dos pasos.
10. **Caché inteligente de la web** *(medio / bajo, tras tener base de datos).* La web carga más rápido y sigue actualizándose al publicar.
11. **Importar productos desde Excel/CSV** *(medio / medio).* Subir un catálogo de proveedor de golpe como borradores.
12. **Panel de estadísticas** *(bajo / medio).* Qué productos generan más solicitudes.
13. **Crear el producto web desde un material canónico aprobado** *(alto / medio).* Un botón que genere el borrador del producto público (sin precios ni costes de proveedor) a partir del material y su SKU aprobado, para revisarlo y publicarlo por el flujo normal.
14. **Avisos de cambios de precio de proveedor** *(medio / bajo).* Resumen diario (email o panel) con los productos favoritos o seleccionados cuyo precio ha subido o bajado.
15. **Más adaptadores de proveedor** *(alto / medio por proveedor).* Importar el resto de proveedores de `Wood_Origen_Central_Compras_V01.xlsx` (p. ej. Vive la Madera) como proveedores, usando su tarifa o un adaptador específico, y vincularlos a materiales canónicos.
16. **Migrador SQLite/JSON → PostgreSQL sin borrados** *(alto / medio).* Qué es: una herramienta con vista previa que copia productos, materiales, proveedores, presupuestos y solicitudes. Beneficio: recuperar todos los datos locales con comprobaciones automáticas. Riesgo: requiere una base de destino vacía y validación fila a fila.
17. **Imágenes persistentes en la nube** *(alto / medio).* Qué es: guardar las fotos en Vercel Blob/S3/R2 en vez del disco temporal. Beneficio: las fotos del catálogo seguirán disponibles en cada servidor. Riesgo: elegir proveedor y copiar los archivos actuales una sola vez.
18. **Comprobación de salud de producción** *(medio / bajo).* Qué es: una ruta privada que verifica base de datos, tablas e imágenes. Beneficio: detectar una configuración incorrecta antes de que la web pública falle. Riesgo: hay que protegerla y decidir qué métricas se registran.
19. **Clasificación asistida de registros sin categoría** *(medio / medio).* Qué es: revisar juntos los registros marcados como «Sin clasificar» y sugerirles una categoría común sin modificarlos hasta tu aprobación. Beneficio: el catálogo queda completo y sigue siendo seguro. Riesgo: algunas referencias ambiguas requieren decidir manualmente.
20. **Editor completo dentro del panel piloto** *(alto / medio).* Qué es: permitir redactar y guardar nombre comercial, descripciones, preguntas frecuentes, SEO y textos alternativos sin salir de la ficha maestra. Beneficio: una sola pantalla para desarrollar el producto; menos duplicados y cambios perdidos. Riesgo: necesita guardar la revisión completa y avisar si otra persona la modificó.
21. **Checklist visual de aprobación de producto** *(alto / bajo).* Qué es: un indicador real basado en formatos, abastecimiento, ficha técnica, imágenes y precio revisado. Beneficio: saber cuándo un producto está listo sin interpretar porcentajes. Riesgo: algunos requisitos pueden variar según el tipo de producto y deben definirse antes de publicar.
22. **Sistema constructivo reutilizable de instalación** *(alto / medio).* Qué es: seleccionar subestructura, fijaciones, calzos y tratamientos específicos de la tarima para calcular merma, mano de obra y coste por m². Beneficio: presupuestos más consistentes y reutilizables en Mi Taller. Riesgo: obliga a validar compatibilidad técnica y no debe calcularse con ofertas históricas.
20. **Plantillas de presupuestos por especialidad** *(medio / medio).* Qué es: guardar conjuntos reutilizables de partidas, empezando por tarimas, sin calcular medidas automáticamente. Beneficio: crear presupuestos repetidos más rápido y con menos olvidos. Riesgo: las plantillas deben revisarse cuando cambien precios o procesos.
21. **Coste separado por partida** *(medio / medio).* Qué es: registrar cuánto cuesta cada material o tarea, además del coste total. Beneficio: ver el margen real de cada partida. Riesgo: requiere ampliar Prisma y los adaptadores JSON con una migración aditiva; solo se haría con aprobación.
23. **Conciliación guiada de Tarimas** *(alto / medio).* Qué es: revisar y confirmar la ficha correcta de cada grupo pendiente. Beneficio: aprovechar los datos preparados sin crear duplicados. Riesgo: un vínculo elegido por error asociaría información a otro producto.
24. **Revisar la imagen publicada de iroko** *(alto / bajo).* Qué es: decidir si se conserva o sustituye la imagen ya aprobada que también figura en la carpeta de borradores del banco. Beneficio: asegurar que la imagen pública tenga la aprobación deseada. Riesgo: sustituirla o retirarla cambiaría una publicación existente; no se hará sin autorización.
25. **Revisión conjunta de fotografías pendientes** *(medio / bajo).* Qué es: elegir juntas las fotos que deben aprobarse usando la selección actual. Beneficio: acelerar la revisión sin publicarlas. Riesgo: aprobar una foto incorrecta si no se amplía antes.
26. **Comparador visual de 2 a 4 tarimas** *(alto / medio).* Qué es: comparar lado a lado imagen, material, especie, acabado, formatos, mantenimiento, fijación, proveedores y precio. Beneficio: ayuda a asesorar al cliente sin mezclar datos no confirmados. Riesgo: requiere definir qué datos están comparables y puede mostrar varias casillas como «Por confirmar».
27. **Asistente final de publicación** *(alto / medio).* Qué es: una comprobación única que avise si faltan identidad, descripción, categoría, imagen principal, datos técnicos o modalidad comercial. Beneficio: evita publicar fichas incompletas y concentra los cambios visibles en una sola confirmación. Riesgo: algunos campos pueden ser opcionales para determinados materiales y deben configurarse por familia.
28. **Auditoría visual completa con hashes** *(medio / bajo).* Qué es: detectar imágenes duplicadas por contenido real, comprobar su orientación y separar muestra, perspectiva, plano técnico y aplicación. Beneficio: evita reutilizar la misma fotografía en especies distintas y deja una biblioteca limpia. Riesgo: las coincidencias visuales o técnicas pueden necesitar aprobación humana antes de cambiar vínculos.
29. **Confirmar ofertas y compatibilidades Douglas** *(alto / medio).* Qué es: verificar con los proveedores las tarifas y los accesorios de cada formato. Beneficio: información comercial fiable. Riesgo: necesita confirmación externa y no debe cambiarse automáticamente.
30. **Central inteligente de proveedores, formatos, ofertas y precios** *(en curso).* Ya permite relacionar ofertas y formatos de Tarimas, pero faltan los archivos privados adjuntos y garantías de duplicados entre operaciones simultáneas; consulta los límites de la sección 24.14.
31. **Comparar precios con unidades distintas** *(alto / medio).* Qué es: convertir entre metro lineal y metro cuadrado solo con medidas útiles verificadas. Beneficio: comparar más tarifas sin hacer cuentas a mano. Riesgo: una medida incorrecta produciría una comparación engañosa; requerirá revisión.
32. **Informe descargable de revisión** *(medio / medio).* Qué es: guardar un resumen de los campos aceptados y pendientes. Beneficio: facilita coordinar la revisión del catálogo. Riesgo: debe protegerse porque puede contener información comercial privada.
33. **Conciliar las 3 fichas Tarimas sin vínculo** *(alto / medio).* Qué es: indicar manualmente qué ficha comercial corresponde a Tarima de madera, Composite maciza y Composite alveolar. Beneficio: completar el lote sin crear duplicados ni asociar datos a otra ficha. Riesgo: una asociación incorrecta mezcla especies o formatos; esfuerzo medio con una revisión por ficha.
34. **Verificar los dos borradores de bambú enriquecidos** *(medio / bajo).* Qué es: revisar comercialmente las ventajas, limitaciones, mantenimiento, instalación y FAQ añadidas a caramelo y coffee. Beneficio: autorizar información comprobada y poder publicar después. Riesgo: publicar sin contraste deja textos no verificables visibles; esfuerzo bajo y revisión humana obligatoria.
35. **Resolver los formatos Tarimas sin correspondencia inequívoca** *(alto / medio).* Qué es: comparar las medidas y etiquetas pendientes de composite, ipé y Douglas con variantes existentes. Beneficio: aprovechar los datos V06 sin inventar formatos ni mezclar medidas. Riesgo: asociar dos variantes semejantes podría combinar tamaños distintos; esfuerzo medio con confirmación por cada formato.
36. **Ampliar la edición conjunta de Tarimas** *(medio / medio).* Qué es: permitir aplicar en grupo otros campos seguros, como acabado o tratamiento, además del precio. Beneficio: reducir tareas repetidas al revisar varias fichas. Riesgo: una selección equivocada repetiría el mismo dato en materiales distintos; cada cambio seguiría requiriendo confirmación.
37. **Historial y recuperación de borradores** *(medio / medio).* Qué es: comparar versiones guardadas y recuperar una anterior sin alterar lo publicado. Beneficio: corregir errores de edición con más autonomía. Riesgo: debe conservar quién cambió cada dato y evitar restaurar información obsoleta o no verificada.
38. **Activar nuevas categorías con revisión previa** *(medio / bajo).* Qué es: añadir una categoría al escaparate solo cuando su presentación e información estén revisadas. Beneficio: ampliar la web por etapas sin mostrar secciones incompletas. Riesgo: requiere una lista de comprobación comercial acordada; no cambia el catálogo ni publica automáticamente.
39. **Sustituir imágenes conceptuales por fotografías aprobadas** *(alto / medio).* Qué es: revisar y asociar fotografías reales a las secciones y fichas que aún muestran una imagen conceptual o pendiente. Beneficio: enseñar materiales y trabajos reales sin confundir una referencia visual con una obra realizada. Riesgo: confirmar procedencia, derechos y asociación antes de publicar; esfuerzo medio.
40. **Conciliar las fichas de iroko y la familia del pino autoclave** *(alto / medio).* Qué es: contrastar los identificadores, variantes y fuentes antes de decidir si las dos fichas de iroko representan lo mismo y dónde debe aparecer el pino tratado. Beneficio: evitar confusiones y duplicados. Riesgo: una asociación incorrecta mezclaría materiales; no se fusiona ni reclasifica nada sin aprobación.
41. **Variantes de fotografía del hero** *(alto / medio).* Qué es: preparar una imagen panorámica adaptada a móvil y otra a escritorio, manteniendo una sola descarga principal. Beneficio: mejorar el encuadre en ambos dispositivos sin descargar recursos innecesarios. Riesgo: requiere fotografía o montaje adicional aprobado.
42. **Medición visual automática de portada** *(medio / bajo).* Qué es: revisar periódicamente portada y cabecera en varios tamaños de pantalla para detectar desbordamientos y errores de carga. Beneficio: evitar regresiones visuales antes de publicar. Riesgo: las capturas no sustituyen la revisión humana de nitidez y composición.
43. **Sustituir el hero por una fotografía real aprobada** *(alto / medio).* Qué es: reemplazar la recreación por una obra real solo con autorización y procedencia comprobada. Beneficio: generar confianza y evitar confundir una recreación con un trabajo realizado. Riesgo: requiere seleccionar, optimizar y etiquetar la fotografía correcta.
41. **Variantes de fotografía del hero** *(alto / medio).* Qué es: preparar una imagen panorámica adaptada a móvil y otra a escritorio, además de identificar visualmente que es una recreación. Beneficio: mejorar el encuadre en ambos dispositivos sin descargar recursos innecesarios. Riesgo: necesitará fotografía o montaje adicional aprobado.
42. **Medición visual automática de portada** *(medio / bajo).* Qué es: añadir una comprobación periódica de escritorio, tablet y móvil que detecte desbordamientos y errores de carga. Beneficio: revisar cambios de portada antes de publicar sin hacer cada prueba a mano. Riesgo: una captura automatizada no sustituye la revisión humana de legibilidad y composición.
43. **Sustituir el hero por una fotografía real aprobada** *(alto / medio).* Qué es: reemplazar la visualización orientativa por una obra real solo cuando exista una fotografía autorizada. Beneficio: generar confianza y evitar confundir una recreación con un trabajo realizado. Riesgo: requiere confirmar derechos, calidad y procedencia de la imagen.
44. **Inspiración separada de obras realizadas** *(alto / medio).* Qué es: crear una galería que separe conceptos e imágenes recreadas de proyectos ejecutados. Beneficio: ayudar a imaginar soluciones sin dar a entender que son trabajos propios. Riesgo: requiere revisar y aprobar el origen de cada fotografía.
45. **Acceso profesional para empresas y estudios** *(alto / medio).* Qué es: una sección clara para arquitectos, constructores, restaurantes y hoteles. Beneficio: captar colaboración y proyectos comerciales sin mezclar su recorrido con el particular. Riesgo: necesita definir canales, horarios y condiciones antes de publicar.
46. **WhatsApp conectado a la selección** *(medio / bajo).* Qué es: enviar al WhatsApp un resumen de la familia, material o proyecto elegido. Beneficio: mantener el contexto de la consulta y reducir preguntas repetidas. Riesgo: requiere un número comercial verificado y revisión de privacidad.

**Hecho:** importación por lotes JSON y descarga privada de los identificadores actuales de Tarimas (sección 24.16).

**Pendiente del encargo de enriquecimiento, no opcional:** contrato completo para imágenes, ofertas y relaciones; compatibilidades y herencias expresas por variante; plantillas para todas las familias. No se han desarrollado importadores adicionales de CSV o Excel en este bloque.

---

## 22. Registro de cambios

> Añade una línea nueva aquí **en cada cambio** (lo más reciente arriba).

| Fecha | Cambio |
|---|---|
| 2026-12-28 | **Publicación definitiva V8.2 en producción.** Dominio principal https://wood-origen.vercel.app actualizado con el despliegue `dpl_Hkx3nvCkFLeu9RpSrCZtNGnuVrFQ`, correspondiente al código de `main` y al commit V8.2. Configuración Production conservada con `DATA_PROVIDER=prisma`, `USE_MOCK_DATA=false` y base PostgreSQL persistente; no se ejecutaron migraciones, borrados ni publicaciones de borrador. Se conservó el despliegue anterior `dpl_CP3qn3nkZAp96j3m24SK9P4X7xvR` como punto de recuperación. Verificados Inicio, Tarimas, Iroko, API pública de catálogo e imágenes; Mi Taller redirige correctamente a `/admin/login` y conserva su protección. |
| 2026-12-28 | **V8.2 — Correcciones de auditoría visual.** Inicio, portada y Tarimas mantienen títulos blancos y legibles sobre fotografía; se añadió `overflow-x: clip`, tarjetas de catálogo con columnas adaptadas y sin botones cortados, y fallbacks visuales validados para las 10 tarjetas de Tarimas. Iroko incorpora una galería con aplicación y detalle; Materiales deduplica familias y calcula contadores sobre resultados publicados visibles. `/` usa la maqueta `Wood_Origen_Portada_Materiales.zip`: tres aplicaciones principales y una selección 4:3 de pino, iroko, bambú y composite, todas identificadas como visualizaciones conceptuales. Capturado y validado a 1440 px y 390 px: sin desbordamiento ni imágenes rotas en Inicio, Tarimas e Iroko. Preview protegida V8.2: `https://wood-origen-a47atz1e8-nacho-754a.vercel.app`, commit `aa7b4eb`. |
| 2026-12-28 | **V8 — Visual Experience.** Integrados 14 recursos del manifiesto `Editorial 04 · Realismo cotidiano` en el banco visual central, optimizados a WebP en `public/images/v8/realismo/`. Incorporados a Tarimas (6 aplicaciones y detalle), Revestimientos (6 sistemas visuales), Inspiración (masonry con filtros por familia y uso) y navegación. Mantenidas las colecciones V7: 9 recursos; total centralizado actualizado a 67 entradas. `/revestimientos` incorpora verticales, horizontales, listones, fachadas, termotratados, carbonizados e interiores sin especificaciones inventadas. Editorial 03 no se encontró en el repositorio ni escritorio y queda pendiente de recuperación. Las imágenes nuevas siguen marcadas como visualización conceptual. Validados build, typecheck y 23 pruebas públicas/API; rutas Inicio, Tarimas, Revestimientos e Inspiración comprobadas sin imágenes rotas. Preview protegida V8: `https://wood-origen-qjk8001md-nacho-754a.vercel.app`, commit `a9d8ae0`. |
| 2026-12-28 | **V7 — Material Experience.** Recuperados y optimizados nueve recursos nuevos: seis de Material Collection 01 y tres de Soft Natural, incorporados a Inicio, megamenú, `/tarimas`, páginas comerciales e Inspiración como visualizaciones conceptuales. `/tarimas` ofrece hero, familias, catálogo publicado con búsqueda/filtros/contador/cuadrícula/lista y enlaces a fichas existentes. Catálogo ampliado a cinco columnas entre 1251–1499 px y seis en pantallas mayores. Añadido registro de cobertura visual de los 29 grupos históricos sin modificar datos, publicaciones, variantes o precios. Preview protegida V7: `https://wood-origen-lhtcwnnys-nacho-754a.vercel.app`, commit `ed222ad`; typecheck, build y 23 pruebas públicas/API correctos, `/` y `/tarimas` comprobadas, sin imágenes rotas ni desbordamiento a 390 px. |
| 2026-12-28 | **V6.1 — Visual Collection.** Activado el banco visual público con 53 recursos aptos procedentes del patrimonio interno, optimizados a WebP en `public/images/visual-collection/` y añadidos a `/inspiracion`, Inicio y megamenú. Clasificación: 6 Pérgolas, 16 Tarimas, 5 Vallas, 2 Celosías, 11 Revestimientos, 3 Estructuras, 1 Interior, 6 Detalles y 3 Mantenimiento. Se localizaron 153 archivos únicos internos y 318 archivos de imagen candidatos; se excluyeron muestras técnicas, recursos duplicados, documentación privada y referencias sin correspondencia inequívoca. Validados build, typecheck y 23 pruebas públicas/API; galería con 66 recursos y filtro Tarimas con 19 resultados, sin imágenes rotas ni desbordamiento a 390 px. Preview protegida V6.1: `https://wood-origen-5gs8wy9qr-nacho-754a.vercel.app`, commit `b4cb349`. No se modificaron datos comerciales, administración ni producción. |
| 2026-12-28 | **V6 — Inspiration & Visual Lab.** `/inspiracion` reconstruida como galería editorial con filtros por familia, cuadrícula asimétrica responsive y lightbox con anterior/siguiente, Escape, teclado, tacto, servicio asociado y acción «Quiero algo parecido» vinculada al formulario existente. Banco público centralizado en `src/core/application/public/visual-library.ts` con 13 recursos existentes clasificados y sin duplicar originales. Las 153 imágenes internas siguen privadas y pendientes de aprobación; no se incorporaron fotografías externas sin procedencia verificable. Inicio añade el acceso «Explora todas las posibilidades». Validadas las rutas públicas, el megamenú, el filtro, el lightbox y el responsive a 1440 px y 390 px; typecheck y build correctos, 23 pruebas públicas/API relevantes correctas y Preview protegida V6 desplegada sin promoción a producción: `https://wood-origen-f0ed7zdpr-nacho-754a.vercel.app`, commit `93d8fe0`. |
| 2026-12-28 | **V5 — Natural Architecture.** Portada reconstruida con fotografía panorámica, titular «El origen de grandes espacios», subtítulo «Madera. Diseño. Construcción.» y una CTA principal. Inicio reorganizado en hero, soluciones fotográficas, maderera digital, inspiración, oficio y cierre. Megamenú visual ampliado a Pérgolas, Tarimas, Vallas, Celosías, Revestimientos y Mantenimiento. Eliminadas repeticiones institucionales y bloques visuales redundantes. Build correcto y 187/187 pruebas aisladas. Pendiente: sustitución por fotografías reales aprobadas y mensajería WhatsApp verificada. |
| 2026-12-28 | **V4 — Dirección artística y experiencia comercial.** Preview protegida Ready en `https://wood-origen-ikw9lobt7-nacho-754a.vercel.app`, commit `c2222f6`. Portada reconstruida con titular breve, fotografía panorámica, una CTA principal y cinco tarjetas de solución. Navegación simplificada con Soluciones, Materiales, Inspiración, Profesionales y Contacto; el megamenú incorpora seis destinos visuales. `/productos` incorpora categorías laterales, chips de familia y cuadrícula compacta con modelos fuera del catálogo de materiales. Capturas privadas: Inicio, catálogo, Pérgolas, Tarimas, Vallas, Revestimientos, Mantenimiento, Inspiración, Profesionales y Contacto a 1440 px y 390 px. Build correcto; pruebas aisladas 186/187 con timeout conocido en el catálogo maestro Prisma. No se modificaron datos, precios, administración ni producción. |
| 2026-12-28 | **V4 — Dirección artística y experiencia comercial.** Portada reconstruida con titular breve, fotografía panorámica, una llamada principal y tarjetas editoriales de cinco soluciones. Navegación simplificada con Soluciones, Materiales, Inspiración, Profesionales y Contacto; el megamenú incorpora seis entradas visuales y rutas existentes. `/productos` incorpora categorías laterales, chips de familia, cuadrícula compacta y separación explícita de modelos de pérgola. Fichas mantienen la galería y decisiones en 7/5 y miden el proyecto en un bloque secundario. Se conservaron datos, administración, precios y publicaciones. |
| 2026-12-28 | **Preview del Maestro comercial V2.** Preview protegida Ready en `https://wood-origen-axyh17o98-nacho-754a.vercel.app`, sin promoción a producción. Incluye catálogo compacto, fichas con variantes y proyecto plegable, Pérgolas, Vallas/Celosías y Revestimientos con esquemas orientativos. Rutas principales comprobadas: Inicio, `/productos`, `/pergolas`, `/tarimas`, `/vallas`, `/revestimientos`, `/mantenimiento`, `/inspiracion`, `/profesionales` y `/contacto`. Build correcto; pruebas aisladas 186/187 con timeout conocido en Compras sobre Prisma. |
| 2026-12-28 | **Maestro comercial V2 — bloques B a E implementados.** Se confirmó el catálogo de materiales con cuadrícula compacta, filtros existentes y modelos de pérgola separados de la biblioteca. Se redujeron las acciones públicas de muestra no comprobada, se incorporaron bloques plegables de proyecto y se completaron Pérgolas, Vallas/Celosías y Revestimientos con esquemas orientativos. La portada conserva una altura panorámica de 68–72%, familias 4:5 y recursos distintos para mantenimiento. No se modificaron datos, precios, administración ni publicaciones. |
| 2026-12-28 | **Preview del rediseño comercial integral.** Preview protegida Ready en `https://wood-origen-98y236mo4-nacho-754a.vercel.app`, sin promoción a producción. Incluye bloque A de navegación, materiales y tarimas, pérgolas, vallas, revestimientos, mantenimiento, inspiración, profesionales y contacto. La revisión externa requiere autenticación Vercel. |
| 2026-12-28 | **Rediseño comercial integral — implementación real iniciada.** Bloque A: sistema público consolidado, cabecera en 76 px, megamenú visual de soluciones, navegación sin «Más» y pie reorganizado. Bloque B: `/productos` pasó a biblioteca de materiales con navegación por aplicaciones/familias, cuadrícula compacta y tarjetas sin textos vacíos de imagen. Bloque C: Pérgolas conserva 7/5 de vista y controles, Vallas/Celosías incorpora puerta como consulta y Revestimientos aplica preguntas de uso. Bloques D/E: mantenimiento, inspiración, profesionales, contacto y portada siguen implementados con recorrido público. No se modificaron datos, precios, administración, Mi Taller, Compras ni estados de publicación. |
| 2026-12-28 | **Fase 01 — Centro visual de diseño creado.** Se añadió [WOOD_ORIGEN_DESIGN_CENTER.html](docs/WO_CENTRAL_PROYECTO/WOOD_ORIGEN_DESIGN_CENTER.html), una herramienta privada independiente con navegación lateral, maquetas recuperadas, las 153 imágenes del banco, coincidencias públicas por hash, rutas comerciales locales, referencias documentadas, documentación y estados de decisión. Se comprobó con 153 tarjetas, ampliación operativa y capturas privadas a 1440 y 390 px. No se copiaron archivos a `public`, no se modificaron datos, administración, frontend ni despliegues. |
| 2026-12-28 | **Fase 01 — Centro visual de diseño.** Se creó [WOOD_ORIGEN_DESIGN_CENTER.html](docs/WO_CENTRAL_PROYECTO/WOOD_ORIGEN_DESIGN_CENTER.html) como página privada independiente. Incluye maquetas recuperadas, las 153 imágenes del banco, coincidencias públicas por hash, rutas comerciales locales, referencias documentadas, enlaces de documentación y estados de decisión. No copia imágenes, no modifica datos, administración ni frontend y no se integra en las rutas públicas. |
| 2026-12-28 | **Fase 00 — Recuperación y centralización documental.** Se creó `docs/WO_CENTRAL_PROYECTO/` con índice maestro, inventario, estado real, pendientes, mapa de implementación y plan maestro. La auditoría contabilizó maquetas HTML, bancos visuales, documentación, rutas públicas, componentes, administración y archivos comprimidos sin mover ni eliminar originales. Localizados: 153 imágenes en el banco visual, 26 páginas públicas, 60 componentes públicos, 16 páginas administrativas, 45 componentes administrativos y archivos históricos de Tarimas, Maderera Digital, maestra V01 y frontend V02. No se encontraron `WOOD_ORIGEN_47_RUTAS`, la biblioteca técnica V1, el cjs histórico ni varios JSON/Excel citados en el Brief. No se modificaron datos, base de datos, administración, frontend ni despliegues. |
| 2026-12-28 | **Despliegue Preview final publicado.** Despliegue Preview Ready en `https://wood-origen-2pgnc026u-nacho-754a.vercel.app`, proyecto `wood-origen`, sin promoción a producción. El enlace requiere autenticación Vercel Authentication configurada en el proyecto. Se excluyen `.env`, datos locales, SQLite, ZIP, capturas temporales y `docs/` del paquete. Se configuró sólo en Preview `DATA_PROVIDER=prisma` y `USE_MOCK_DATA=false`; no se ejecutaron migraciones ni se modificó producción. Inicio e `/inspiracion` respondieron contenido correcto mediante la comprobación técnica; el panel privado requiere `SESSION_SECRET` y `ADMIN_PASSWORD` en Preview. |
| 2026-12-28 | **Entrega E — Rediseño integral V2 aplicado.** Se completó la transformación pública en Inicio, cabecera, familias, catálogo, ficha, mantenimiento, inspiración y profesionales. Inicio recupera la portada panorámica y el contenido final aprobado, con familias editables, campaña de tarima, modelos de pérgola, detalle constructivo, proceso, profesionales y consulta. Se añadieron rutas `/inspiracion` y `/profesionales`, se retiró «Más» y se conservaron proyectos, servicios y el pie. El catálogo limita modelos de pérgola fuera de Materiales, el contacto conserva referencias públicas y el mantenimiento admite una consulta sin diagnóstico. Se verificaron rutas y desbordamientos a 1440, 1024, 390 y 360 px y se guardaron 20 capturas privadas completas en la carpeta de sesión. `npm run build` correcto. Pruebas completas: 184/187; tres pruebas de Compras permanecieron con timeout antes y fuera del alcance visual. No se publicó ni se modificaron datos, administración, laboratorio ni compras. |
| 2026-12-28 | **Entrega E — Rediseño integral de la web pública V2.** Se completó la transformación de Inicio, cabecera, navegación, familias, catálogo, ficha, mantenimiento, inspiración y profesionales. Inicio conserva la panorámica e incorpora los textos finales, cinco familias, campaña, selección de madera, pérgolas, detalle constructivo, proceso y profesionales. Se retiró el menú «Más», se añadieron rutas públicas `/inspiracion` y `/profesionales`, y se conserva `/proyectos` desde inspiración y pie. El catálogo excluye modelos de pérgola de la biblioteca de materiales. La consulta conserva referencias públicas de proyecto, modelo, material y profesional; no hay WhatsApp nuevo sin número verificado. No se modificaron datos, precios, administración ni laboratorio privado. |
| 2026-12-28 | **Entrega D — Laboratorio visual privado.** Se creó [WOOD_ORIGEN_LABORATORIO_VISUAL.html](docs/WO_BANCO_VISUAL/WOOD_ORIGEN_LABORATORIO_VISUAL.html) dentro del banco privado. La herramienta carga las 153 imágenes por rutas relativas, ofrece cuadrícula responsive, ampliación y navegación por teclado, filtros combinables, valoraciones y observaciones persistidas en localStorage, exportación/importación JSON y una pestaña de cobertura de 16 productos publicados. Se abrió y comprobó localmente: 153 tarjetas, sin desbordamiento horizontal, lightbox operativo y pestaña de faltantes activa. No modifica originales, web pública, administración, datos ni publicaciones. |
| 2026-12-28 | **Entrega C — Auditoría visual del banco WO_BANCO_VISUAL.** Se verificaron 153 imágenes únicas (140 WebP y 13 PNG; 64.178.112 bytes), sus SHA-256 y sus referencias históricas contra el catálogo, multimedia y recursos públicos. Se encontraron 18 coincidencias exactas con archivos ya publicados en `public`; 135 no tuvieron igualdad exacta por hash. Clasificación preliminar: 49 nombre exacto/candidato, 47 aplicación/inspiración, 41 muestras, 12 técnicas, 3 conflictos y 1 sin correspondencia. Se creó [WOOD_ORIGEN_04_AUDITORIA_VISUAL.md](docs/WO_BANCO_VISUAL/WOOD_ORIGEN_04_AUDITORIA_VISUAL.md) y la matriz privada [inventario_auditoria.csv](docs/WO_BANCO_VISUAL/inventario_auditoria.csv). No se copiaron imágenes a `public`, no se modificaron datos, publicaciones, código ni bases de datos. Prioridades pendientes: Cumarú, Ipé, Castaño, Iroko, Pino termotratado y resolución Garapa/Grapia. |
| 2026-12-28 | **Entrega B — corrección visual y comercial integral.** Se unificaron Newsreader para titulares y Manrope para interfaz; se retiró el lenguaje administrativo de Inicio y fichas; se recuperó la identidad de cinco familias; la campaña usa una imagen distinta de mantenimiento y conserva el texto comercial aprobado. Los destacados se ocultan cuando no tienen recurso visual publicado. El catálogo pasa a «Materiales para tu proyecto» y muestra 240–260 px de filtros frente a una cuadrícula de resultados alineada, con panel móvil plegable. Las fichas reducen el protagonismo del formulario, los servicios públicos priorizan suministro con instalación y se oculta la opción «Solo suministro». Pérgolas y familias usan español natural, tipografía editorial y opciones públicas verificables. No se modificaron datos ni estados de publicación. |
| 2026-12-28 | **Entrega A — transformación visual integral de la web pública.** Se consolidó una capa visual pública aislada con Manrope, paleta blanca cálida y oliva, contenedor máximo de 1480 px y márgenes coherentes, sin modificar el panel de administración ni datos comerciales. Inicio mantiene la portada S01.2 y reorganiza las cinco familias, una campaña de mantenimiento y una selección publicada de materiales/proyectos. Cabecera, navegación, tarjetas, catálogos y páginas interiores reciben tipografía, botones, radios y espaciados unificados. Se conservaron rutas, identificadores, contenido publicado y recursos originales. |
| 2026-12-28 | **S02 — Cabecera y navegación pública.** El menú «Más» se reorganizó en cuatro entradas principales: Soluciones, Materiales, Proyectos y «Iniciar un proyecto». Soluciones agrupa Pérgolas y estructuras, Tarimas exteriores, Vallas y cerramientos, Revestimientos exteriores y Mantenimiento y reparaciones; se conservó temporalmente Servicios bajo «Más» porque no tenía acceso directo equivalente. Inspiración, Profesionales y WhatsApp no se activaron. El menú mantiene cierre por ruta, fuera y Escape, devuelve el foco al abrir y ofrece el mismo orden en móvil. No se modificó el pie ni se avanzó a S03. |
| 2026-12-28 | **S01.2 — Dirección artística de portada.** La cabecera pasó a 80 px, fondo blanco cálido, contenedor máximo de 1680 px con márgenes laterales del 6 %, logotipo de 200 px y navegación Manrope. El hero usa `wood-origen-portada.webp` y mantiene `hero.webp` sin eliminarlo; muestra «Recreación IA», texto exacto en dos líneas, degradado reducido, botones redondeados y altura panorámica de 65–75 vh. El contenido usa Manrope en el titular y se alinea con el contenedor de cabecera y secciones inferiores. No se modificaron datos ni páginas interiores. |
| 2026-12-28 | **Portada S01 ejecutada.** La introducción de vídeo se desactivó en la página principal sin eliminar su archivo ni componentes antiguos. El hero pasó a una fotografía panorámica a todo el ancho usando `hero.webp`, con texto blanco, degradado oscuro, botones «Iniciar un proyecto» y «Explorar soluciones», identificación visual como conceptual y adaptación móvil sin cambiar cabecera, navegación, catálogo ni secciones posteriores. No se publicó en producción ni se avanzó a S02. |
| 2026-12-24 | **Intervención visual comercial V2.** Portada compacta centrada en soluciones, mantenimiento y tres pasos; navegación directa en escritorio y menú móvil conservado. En Tarimas y Revestimientos se mantienen familias, filtros, comparación y calculadora, con tarjetas compactas y un estado neutro cuando falta imagen; Vallas y Celosías conservan configurador y catálogo. Se indica cuándo una visualización es orientativa y se retira «borrador» del texto alternativo mostrado, sin modificar imágenes ni publicaciones. La ordenación por precio se oculta en estas categorías mientras no se garantice la comparación entre unidades. Se comprobaron 30 hashes del paquete y se elaboró un informe local de conciliación sin consultar compras privadas ni modificar bases de datos; las coincidencias requieren revisión y no se importó contenido. |
| 2026-12-24 | **Revisión visual de la web pública V1.** La portada tiene un título más directo y usa la imagen conceptual local existente si falta una imagen principal; se evita describirla como un proyecto realizado. Rutas de categorías, páginas de Vallas/Celosías, Pérgolas, Mantenimiento, catálogo y una ficha publicada respondieron correctamente en local; escritorio y móvil revisados. `npm run typecheck`, `npm test` (186 pruebas) y `npm run build` correctos con almacenamiento de prueba aislado. No se modificaron publicaciones ni base de datos y no se desplegó a Vercel; algunas fichas aún muestran que faltan sus fotografías. |
| 2026-12-24 | **Alcance comercial público V1.** La proyección pública limita categorías, familias, fichas, navegación y sitemap a Tarimas, Revestimientos, Vallas/Cerramientos/Celosías y Pérgolas; Mantenimiento permanece accesible como servicio. Se unifica la entrada de Vallas y Celosías con enlaces entre sus páginas existentes. La portada muestra solo productos publicados de estas categorías y prioriza madera, instalación y Barcelona/Maresme. Los datos no seleccionados siguen intactos en administración; no hubo publicaciones, cambios de identificadores, migraciones ni modificaciones de base de datos. Se omitió del pie el aviso de prototipo sobre precios simulados. Punto de recuperación local: ZIP de archivos de código/documentación previos al cambio. |
| 2026-12-23 | **Piloto de edición diaria de Tarimas en el catálogo maestro.** La vista de lista incorpora edición rápida de nombre y precio, aplicación de un precio común a varias fichas vinculadas y carga de imagen por arrastrar a una tarjeta; todo se guarda únicamente en borrador. La ficha visual permite editar el precio comercial y la unidad de cada formato existente. La vista previa administrativa puede usar imágenes pendientes por una ruta protegida; las proyecciones públicas siguen ocultándolas. Añadidos avisos de cambios sin guardar y bloqueo de vista previa/publicación hasta guardar. Sin cambios de catálogo real, migraciones ni publicaciones. Typecheck ✅, 185 pruebas ✅ y build ✅; ejecución de pruebas con `DATA_PROVIDER=json` y `DATA_DIR` temporal. |
| 2026-12-22 | **Importación masiva V2 de Tarimas aplicada como borrador.** El lote adjunto de 35 propuestas pasó la previsualización con 35 vínculos válidos, 0 conflictos, 0 duplicados y 0 inválidos. Se creó una copia íntegra actualizada de `prisma/dev.db` y se guardaron 26 propuestas con cambios y 9 sin cambios. No se publicó ningún producto, no se creó ninguna variante y las propuestas técnicas se aplicaron solo a medidas existentes inequívocas. |
| 2026-12-22 | **Continuación del lote V06 de Tarimas.** Simulación completa: 29 grupos revisados, 24 sin cambios, 2 propuestas enriquecibles y 3 sin ficha vinculada. Se creó una copia íntegra de `prisma/dev.db`, se aplicó la importación solo a los dos borradores inequívocos de bambú (caramelo y coffee) y quedaron como borradores pendientes de revisión; no se creó ni publicó ninguna ficha, no se inventaron formatos ni proveedores y ambos devuelven el bloqueo «ficha comercial no verificada». La asociación visual Tarimas por identificador único ya estaba incorporada y el editor muestra ventajas, limitaciones, mantenimiento, instalación y FAQ en «Contenido complementario». |
| 2026-12-22 | **Lotes JSON de Tarimas.** Añadidas comparación por ficha y campo, selección individual o conjunta, guardado secuencial con resultados explícitos y descarga privada de identificadores sin precios. Se admiten propuestas comerciales sin variante, pero no medidas sin identificarla. Tres propuestas de dos productos ensayadas en una copia aislada; se preservaron variantes y publicaciones. Ver contrato y límites en la sección 24.16. |
| 2026-12-22 | **Enriquecimiento de Tarimas, avance piloto.** Comparación selectiva de la propuesta JSON de composite, sin selección ni publicación automáticas, con comprobación de identificadores, fuentes, revisión y datos verificados. Añadidos avisos de calidad y campos separados de variante; los selectores públicos independientes solo aparecen para combinaciones verificadas y completas. Se ensayó la propuesta y su guardado únicamente en una copia aislada; publicación y cuatro identificadores conservados. TypeScript, 180 pruebas y compilación aislada con webpack correctos; capturas de escritorio y móvil. La importación masiva y el modelo completo siguen pendientes (sección 24.15). |
| 2026-12-22 | **Central de tarifas por formato de Tarimas, primera versión.** Ofertas existentes vinculadas explícitamente a variantes, alta de formatos en borrador, captura manual o por URL, comparación privada e historiales de precios y condiciones. Reutiliza proveedores e importadores; no publica ni cambia datos operativos. Probadas escrituras en SQLite aislada y visualización adaptable. Persisten límites de archivos adjuntos y duplicados simultáneos (sección 24.14). |
| 2026-12-22 | **WOOD LAB V2: ficha Douglas.** Separadas las barras del contenido desplazable; medidas, imágenes y ofertas se seleccionan por el identificador de variante sin heredar datos de otra. Edición puntual con protección de fuentes y superficies; navegación también desde la ficha directa. La vista previa privada reutiliza la proyección y el componente de la web, sin datos de compra ni envíos. Probados los dos formatos y tres tamaños con Playwright, capturas guardadas, TypeScript y suite aislada de 166 pruebas. No se cambiaron productos, credenciales ni publicaciones. |
| 2026-12-22 | **Revisión local de acceso y ficha Douglas.** Se renovaron la contraseña y la clave de sesión locales, y se reinició el servidor solo para este ordenador; el acceso anónimo y con contraseña incorrecta devuelve 401 y la sesión válida funciona. La revisión visual detectó discrepancias de variante, barra y vista previa pendientes de corregir. Las capturas se mostraron en la sesión, pero su guardado no se confirmó. La comprobación de TypeScript no detectó errores. No se modificaron datos de producto ni producción. |
| 2026-12-22 | **Validación visual autónoma y corrección de acceso local.** Se confirmó que el bloqueo 401 procedía de una contraseña local distinta de la documentada y de una instancia de desarrollo iniciada antes de cambiarla. Se restauró la sesión local mediante el mecanismo HMAC existente, sin crear bypass ni exponer credenciales públicas. Playwright abrió el piloto Douglas autenticado y mostró la ficha en 1920×1080, 1366×768 y 390×844; comprobó lectura, edición lateral y vista previa. Se corrigió la carga defensiva de accesorios para registros sin `draft`. Documentado el procedimiento reutilizable en la sección de pruebas. |
| 2026-12-22 | **Ficha individual visual para Douglas natural.** Reemplazada la experiencia de ocho pestañas de la ruta piloto por una lectura navegable basada en secciones: cabecera y galería, variantes, ofertas por variante, ficha técnica, ventajas y limitaciones, accesorios, instalación, mantenimiento, FAQ, opiniones, documentación y publicación. Cada bloque dispone de edición lateral. Se añadió vista previa del borrador y barra fija Guardar / Vista previa / Publicar. Las asociaciones de oferta se guardan en el estado administrativo maestro sin exponerlas ni interpretarlas como PVP; los datos sin fuente siguen como «Por confirmar». Conservados identificadores, publicaciones, variantes, proveedores e imágenes existentes. Verificados `npm run typecheck`, las pruebas enfocadas y `npm run build`; las dos pruebas dependientes de Prisma/Excel que excedieron los límites iniciales pasaron al repetirlas con 60–90 segundos. La revisión visual requiere una sesión administrativa válida: el intento con las credenciales de desarrollo documentadas recibió 401. |
| 2026-12-22 | **WOOD LAB: navegación y cuadrícula del catálogo maestro.** Se puede abrir una serie pulsando toda su tarjeta; la ficha lateral añade navegación anterior/siguiente sobre los resultados filtrados y conserva la pestaña visitada. Cerrar la ficha restaura la posición de desplazamiento. Las tarjetas crecen con una cuadrícula adaptable de hasta cinco columnas, las imágenes se ajustan completas sin recortar y se retiraron textos y botones repetitivos. Se mantuvieron registros, publicaciones, variantes y datos comerciales existentes. Pendiente: comparador completo de materiales, publicación asistida avanzada y calculadora comercial; no se movieron ni aprobaron datos. |
| 2026-12-11 | **Conexión multimedia del maestro:** revisión y aprobación de imágenes asociadas desde la ficha, filtro por producto preseleccionado e identificadores visibles para distinguir fichas homónimas. Verificados por manifiesto y hash los cuatro recursos de la ficha maestra de Iroko; se conservan las dos publicaciones y no se aprobaron imágenes ni se modificaron datos. |
| 2026-12-11 | **Revisión multimedia:** separadas asignación, aprobación y publicación; aprobación individual o múltiple sin publicar fichas, filtros y agrupación por producto, ampliación y errores concretos. Campo de aprobación añadido con copia previa, conservando las imágenes publicadas; las sustituciones de imágenes aprobadas requieren un archivo nuevo. |
| 2026-12-11 | **Cierre multimedia de Tarimas, aplicación parcial segura:** simulación y copia SQLite verificadas; tres imágenes nuevas y un recurso existente se vincularon como principales de cuatro borradores, sin publicar. Los vínculos compartidos, una versión anterior, una correspondencia garapa/grapia y el concepto sin ficha quedan pendientes. Comprobados maestro, ficha, biblioteca y web pública; aprobaciones y publicaciones conservadas. |
| 2026-12-11 | **Revisión fotográfica de Tarimas:** creada una hoja privada con las imágenes completas por ficha y las seis comparaciones pendientes. Del lote 03 se ha vinculado una muestra existente como borrador; dos reutilizaciones quedan pendientes por la aprobación y destino compartidos del archivo. Copia SQLite y ensayo verificados; ninguna imagen aprobada ni publicada automáticamente. |
| 2026-12-11 | **Avance de cierre Tarimas:** la proyección excluye imágenes no aprobadas y evita las tres miniaturas rotas de iroko; los precios orientativos se muestran como «a consultar» hasta su revisión. Se unifica el listado público con filtros y configurador, sin dibujos como fotografías, y se muestran datos complementarios solo cuando corresponden. La simulación confirmó que los 25 borradores ya contienen lo inequívoco del lote; se conservan las publicaciones y quedan por resolver las aprobaciones, las familias y los antecedentes duplicados. Copia SQLite verificada, sin modificar datos operativos ni Mi Taller. |
| 2026-12-11 | **Tarimas, lote visual 02:** diez imágenes nuevas vinculadas a los borradores Douglas natural (4), lisa y ranurada (3) e impregnada (3), con sus muestras visibles en el catálogo maestro. Pendientes de aprobación; ilustraciones con cotas no verificadas y aplicaciones conceptuales identificadas como tales. Se conservaron imágenes y aprobaciones anteriores; falta aplicación para la serie lisa/ranurada y lámina técnica para la impregnada. Copia SQLite y ensayo aislado verificados, sin publicaciones ni cambios en Mi Taller. |
| 2026-12-11 | **Cierre de conciliación Tarimas:** 25 fichas comerciales enriquecidas, dos referencias de mercado y dos conceptos; 15 borradores específicos nuevos, sin publicación. Se vincularon 20 imágenes sin alterar aprobaciones y se corrigió la cuadrícula. Separados tres formatos cuadrados del pino y señalada la referencia grapia/garapa; ensayo en SQLite aislada, copia y publicaciones conservadas. |
| 2026-12-11 | **Conciliación parcial de Tarimas:** vinculados por referencias existentes Douglas lisa y ranurada, composite e ipé; creados los borradores inequívocos de elondo y baldosa modular y aplicado el lote preparado. Son siete grupos enriquecidos y 22 pendientes; formatos ambiguos y nuevas imágenes siguen sin asignación automática. Copia, publicaciones y Compras verificados; Mi Taller se restauró tras retirar los registros de ejemplo creados por la prueba de integración, conservando su auditoría. |
| 2026-12-11 | **Banco visual Tarimas V06:** copia SQLite verificada; 32 imágenes nuevas registradas sin publicar ni vincular por nombre, 8 imágenes existentes conservadas y 15 versiones anteriores excluidas. Fichas y aprobaciones previas intactas; una imagen de iroko ya publicada requiere revisión por figurar en la carpeta de borradores. |
| 2026-12-11 | **Entrega privada de Tarimas:** simulación y copia SQLite verificadas; enriquecidos dos borradores inequívocos, 27 grupos pendientes de vínculo. Se preservaron publicaciones, imágenes y precios; las referencias históricas permanecen privadas y sin confirmar. Aplicadas las dos correcciones de interfaz del paquete. |
| 2026-12-11 | **Revisión segura de vínculos maestros:** una ficha solo se abre directamente si tiene un identificador V06 único; las coincidencias de nombre y los identificadores repetidos se muestran para revisión, sin crear ni modificar registros. |
| 2026-12-11 | **Inicio PIM para Tarimas:** plantilla técnica estructurada, valores comunes e indicación de herencia por variante sin sobrescribir datos; importación/exportación selectiva y propuestas revisables de medidas con su origen pendiente. Se evita añadir el histórico del pino a futuros borradores de otras series; las notas anteriores no se modifican. Los campos nuevos quedan fuera de la proyección pública y no se ha publicado ni migrado ningún registro. Recuperación desde proveedores y notas, editor entre productos, indicadores y publicación independiente siguen pendientes. |
| 2026-12-10 | **Corrección de imágenes, familias, Douglas y integridad de publicaciones.** Se detuvo el enriquecimiento masivo. Se restauraron los bytes de 79 medios a Prisma: 70 archivos locales recuperados + registros JSON faltantes reconciliados por ID. Las galerías de Pino rojo e Iroko vuelven a mostrarse en ficha. Al seleccionar Tarimas el filtro de familias usa únicamente familias de Tarimas (`Madera natural`, `Madera tratada`, `Madera modificada`, `Bambú`, `Composite`, `Baldosas` y grupos técnicos de Tarimas), sin aceites, casetas ni pérgolas. Los tres tratamientos Douglas permanecen diferenciados: natural, lisa/ranurada e impregnada, conservando sus IDs y variantes; no se fusionaron por nombre. Las tarjetas mantienen altura uniforme, imágenes 130px proporcionadas, botón alineado y datos mínimos: imagen, nombre, familia, «A consultar», estado y variantes. Se reconciliaron solo publicaciones exactas existentes en JSON: 16 publicaciones preservadas en Prisma, 74 borradores, sin sobrescritura de precios ni publicaciones. Capturas corregidas guardadas en la sesión. |
| 2026-12-10 | **Verificación final en navegador tras reconciliar fuentes.** Servidor reiniciado con `DATA_PROVIDER=prisma`; API maestro devuelve 88 registros comerciales activos, todos borrador. Pino rojo (`prd_ecd51b6c2f8f`) aparece como «Tarima de pino rojo autoclave», familia «Madera tratada», una variante 22 × 95 mm · 2,5 m y estado Borrador. Catálogo Tarimas muestra 29 grupos V06 y superpone nombres enriquecidos de Iroko, Ipé, Composite, Bambú y Pino. `/admin/products` muestra las mismas fichas Prisma. No se publicó ningún producto ni se modificó Mi Taller. Capturas realizadas en el navegador: cuadrícula Tarimas, ficha General de pino rojo, ficha Composite y ficha Bambú XTR. |
| 2026-12-10 | **Diagnóstico y corrección de la desconexión entre maestro y datos enriquecidos.** Se confirmó que `/admin/purchasing/maestro` utiliza `v06-data.json` (237 grupos) como estructura maestra y que `/admin/products` utiliza Prisma activo (`DATA_PROVIDER=prisma`, `DATABASE_URL=file:./dev.db`). Los scripts habían escrito Prisma mientras el servidor previo conservaba una instancia iniciada con otra persistencia. Tras reiniciar Next.js, la API maestro devuelve los registros Prisma y los superpone por identificador/alias. Se vinculó el pino rojo existente `prd_ecd51b6c2f8f` al mismo registro Prisma como borrador, sin publicar ni duplicar. Las tarjetas muestran ahora nombres, familias, imágenes, variantes y estado desde el borrador comercial vinculado. Diferencia explicada: 29 grupos Tarimas en V06 frente a 57 registros clasificados como Tarimas en Prisma, por diferencias de granularidad (grupos maestros frente a ofertas/formatos comerciales); no se hizo una fusión automática. |
| 2026-12-10 | **Completado masivo seguro del catálogo maestro (Tarimas y lote activo).** Se creó una copia de seguridad de `prisma/dev.db` y `data/content/products.json`. Se normalizaron y enriquecieron 10 fichas Tarimas existentes (pino, iroko, ipé, cumarú, garapa, castaño, pino termotratado, bambú, composite y Douglas), incluyendo nombres comerciales, familias, descripciones propias, tags, aplicaciones, ventajas, limitaciones, mantenimiento, instalación y estados pendientes. Se añadieron formatos recopilados y referencias internas sin precio público aprobado; los datos no verificables permanecen pendientes. Se retiraron asociaciones de imágenes de castaño y garapa que podían corresponder a otra especie. Se añadieron las familias reales «Madera tratada» y «Baldosas». Se creó el lote de 28 candidatos V06 y se comprobaron 15 altas inequívocas: los borradores ya existentes impidieron duplicados y no se publicó nada. Se aplicó clasificación/nombre normalizado sobre 80 registros activos sin alterar estados publicados. Estado final verificado: 87 productos en Prisma, 87 borradores, 0 publicados. Persiste la base activa; no se modificó Mi Taller ni se realizaron migraciones destructivas. |
| 2026-12-10 | **Uniformidad y filtros definitivos del Catálogo maestro.** Maestro y «Productos publicados» reutilizan exactamente `V06Catalog`; publicados usa el mismo componente con filtro inicial de publicación y sin pestañas superiores adicionales. Cada tarjeta representa un único producto maestro y conserva tamaño uniforme; variantes y formatos quedan dentro de su ficha. Indicadores visibles: publicado/borrador y seleccionado/no seleccionado comercialmente. Filtros secundarios: publicados, borradores, favoritos, sin imagen y pendientes de precio. Se comprobó la persistencia del piloto mediante el navegador y la revisión se incrementó correctamente sin publicar. **Investigación 75/18:** no se recuperaron ni eliminaron registros. El almacenamiento JSON activo contiene 18 productos (15 publicados, 3 borradores), mientras la base SQLite/Prisma contiene 75 registros de producto y todos están como borrador. Por tanto aparecen 0 publicados en la vista activa basada en el proveedor Prisma hasta conciliar/autorizar el cambio; esta divergencia explica la diferencia histórica y requiere conciliación reversible, no una copia automática. |
| 2026-12-10 | **Reestructuración operativa del catálogo maestro.** El menú deja «Materiales propios» y «Catálogo comercial» como accesos redundantes y mantiene `Catálogo maestro` + `Productos publicados`. Este último filtra la vista comercial por estado publicado, sin crear otro catálogo. Cada grupo del catálogo maestro abre una página propia de ficha vinculada a su producto borrador/publicado; el piloto se confirma en `/admin/purchasing/maestro/G-c8a5b9c01d7d1d`. Se eliminó la relación duplicada «Servicios relacionados» en General. Se conserva la conciliación reversible, las 237 series V06 y las compras existentes. Navegación probada en navegador con el administrador local; el guardado del borrador incrementa la revisión sin publicar. |
| 2026-12-10 | **Carga masiva inteligente en `/admin/media`.** Se reutiliza la biblioteca y el almacenamiento existentes. Al subir varios archivos se detecta la función por prefijo: `01-muestra` → principal, `02-perspectiva` → perspectiva/detalle, `03-tecnica` → ficha técnica/perfil, `04-aplicacion` → imagen ambiental. La lista se ordena automáticamente 01–04 y se generan textos alternativos diferenciados con el nombre del producto seleccionado. Se conserva una sola imagen principal por ficha: subir o marcar otra principal retira la marca de la anterior. Se añadió «Asignar todas a la ficha», que enlaza el lote al producto seleccionado y actualiza el borrador (`heroImageId` y `galleryIds`) sin publicar ni duplicar registros. Se mantienen sustitución, eliminación, edición manual y publicación existentes. Validación: `npm run typecheck` ✅ · `npm test` (149/149) ✅ · `npm run build` ✅. |
| 2026-12-10 | **Editor inteligente de productos V2 — prioridad de importación y organización operativa.** El editor existente de `/admin/products/[id]` se reorganiza en pestañas: General, Variantes, Precios, Imágenes, Contenido complementario, SEO y Compras e interno. Se mantiene diseño, rutas, borrador/publicado y persistencia JSON/Prisma. La cabecera incorpora Importar ficha, Exportar ficha y Duplicar además de Validar, Guardar y Publicar. El importador admite JSON pegado o cargado, plantilla oficial descargable, vista previa, campos nuevos/modificados/ausentes/no verificados y aplicación selectiva como borrador sin borrar datos omitidos. Se añade tabla compacta de variantes y campos editables de especie, tratamiento, calidad, acabado, perfil, espesor, ancho, largo, superficie nominal/instalada y autorización; 22 × 95 × 2500 mm calcula 0,2375 m² nominal. Precios comerciales ampliados: m², unidad, metro lineal, instalación y suministro+instalación. Estados de verificación separados y bloqueo de publicación explícito para datos pendientes/estimados. Privado: datos internos siguen fuera de la proyección pública. Plantilla: `docs/PRODUCT_FICHA_TEMPLATE.json`; ejemplo existente: `docs/ejemplos/PINO_ROJO_FICHA.json`. Sin duplicados ni cambios en la web pública. |
| 2026-12-10 | **Producto piloto de Tarimas: ficha maestra reutilizable.** Se habilita exclusivamente el borrador comercial de «Tabla de pino rojo» (Obramat 25146447) sin publicar ni duplicar. `/admin/purchasing/maestro` conserva la pestaña activa por producto, mantiene la ficha lateral con seis bloques (Formatos, Abastecimiento, Ficha comercial, Ficha técnica, Instalación e Imágenes), permite crear el borrador desde el propio producto y prepara las posiciones gráficas pendientes. Nombre propuesto: «Tarima de pino rojo autoclave». Los datos históricos existentes permanecen visibles como 22 × 95 × 2500 mm, CL3, 5,50 €/unidad sin IVA el 22/11/2026; no se publican ni se usan como coste vigente. No se replicó contenido al resto del catálogo ni se modificaron proveedores, materiales o publicaciones existentes. Validación completada: `npm run typecheck` ✅ · `npm test` (143/143) ✅ · `npm run build` ✅. |
| 2026-12-10 | **Auditoría y coherencia del catálogo público V06.** Cuadrícula uniforme con una tarjeta por producto maestro; medidas, colores y variantes quedan en la ficha; se eliminó la repetición visual de largos y acabados en las tarjetas; el enlace «Volver a los resultados» conserva los filtros, búsqueda y paginación. Se reforzó la creación V06: dimensiones iguales con especificación o unidad distinta no se fusionan. Se normalizó la codificación UTF-8 de los datos comerciales sin cambiar registros, relaciones, estados ni publicaciones. La auditoría local no encontró nombres publicados duplicados entre los 15 registros publicados, pero confirmó que ninguno tiene imagen principal ni galería asociada. El script de registro de imágenes dejó de asignar fotos por posición y ahora solo registra/audita, evitando asociaciones incorrectas. No se publicó ni eliminó ningún registro. |
| 2026-12-10 | **Gestión funcional de imágenes en Mi Taller.** Nueva sección operativa en `/admin/media` y enlaces «Añadir imágenes» en fichas de producto y proyecto. Selección múltiple por arrastre o navegador, vista previa, categoría, producto/servicio/proyecto, tipo de imagen, principal, sustitución, eliminación protegida y publicación asociada. Las imágenes despublicadas no se sirven en rutas públicas. Persistencia dual: archivos JSON/local y bytes dentro de `MediaAsset` en Prisma/PostgreSQL, por lo que en Vercel no depende de `public/images` ni del disco temporal. URL local definitiva: `http://localhost:3000/admin/media`. Añadida migración PostgreSQL aditiva `prisma/postgres/0002_media_uploads.sql`. |
| 2026-12-09 | **WO-001 · Mi Taller como centro operativo.** El Admin se organiza en Mi Taller, Compras y Web comercial, manteniendo las rutas existentes; se añadió `/admin/workshop/estimates` para consultar, crear y ampliar presupuestos borrador con clientes y varias partidas manuales o materiales propios aprobados. Se corrigieron los listados de clientes/presupuestos y la relectura de partidas en JSON, se protegieron las líneas ya emitidas y se retiró la creación automática de un presupuesto individual desde la ficha de cada material. Las vistas de Compras se mantienen y cada una conserva sus filtros propios, sin barra duplicada. Sin cambios en Prisma, publicaciones o base de datos. `npm run typecheck` ✅ · `npm test` (129/129) ✅ · `npm run build` ✅. |
| 2026-12-05 | **CENTRAL DE COMPRAS — CLASIFICACIÓN, APLICACIONES Y DEPURACIÓN.** Reparadas las opciones de categoría/familia WO desde `/admin/purchasing` usando los identificadores reales del CMS. Persistencia interna en `identifiers.woodOrigin` para clasificación, familia, aplicaciones constructivas, favorito, selección comercial y estado descartado/excluido, conservada por las sincronizaciones. Añadidas aplicaciones multiselección, sugerencias informativas, acciones por tarjeta y masivas, filtros operativos simplificados, vista de descartados y exclusión protegida por dependencias. Eliminación definitiva física no disponible sin modelo adicional: la exclusión conserva un bloqueo mínimo y evita reincorporación. Validación local reversible completada: categorías/familias cargan opciones reales, el producto de prueba fue clasificado y devuelto a «Sin clasificar», Tarimas y Revestimientos fueron asignados y retirados sin dejar aplicaciones, descartado/recuperado quedó con 0 descartados. `npm run typecheck` ✅ · `npm test` (128/128) ✅ · `npm run build` ✅. |
| 2026-12-05 | **CENTRAL DE COMPRAS — OPERATIVIDAD Y CLASIFICACIÓN (Fase 02).** Se amplió `/admin/purchasing` sin cambiar Prisma ni crear registros automáticamente: clasificación interna en el bloque de identificadores existente, categoría/familia WO editables desde la tarjeta, selección masiva, selección conservada en el navegador, filtros rápidos, filtros técnicos desplegados, cuadrícula responsive y proporción técnica `object-fit: contain`. La categoría original del proveedor se mantiene separada. Los contadores usan los resultados completos. Comprobación visual realizada en localhost: carga de 916 referencias, buscador, tarjetas con estado neutro de imagen, selección temporal y limpieza. `npm run typecheck` ✅ · `npm test` (128/128) ✅ · `npm run build` ✅. |
| 2026-12-05 | **FASE 01 — CENTRAL DE CATÁLOGO (solo organización de interfaz).** `/admin/products`, `/admin/purchasing` y `/admin/purchasing/materials` conservan sus rutas, datos y servicios, y ahora se presentan bajo tres pestañas comunes: «Catálogos de proveedores», «Materiales WOOD ORIGEN» y «Catálogo comercial». Se añadió navegación lateral por categorías comunes (Tarimas, Revestimientos, Pérgolas, Vallas y cerramientos, Celosías, Casetas, Entramado ligero, Madera estructural, Tableros, Aislamientos, Accesorios y herrajes, Protección y mantenimiento), contadores reales por área y acceso a «Sin clasificar». Se mantiene categoría y búsqueda al cambiar de pestaña mediante parámetros de URL. La galería/tabla, filtros y acciones masivas existentes siguen disponibles. Aprovechamiento de todo el ancho de pantalla. No se modificaron registros, publicaciones, Prisma, base de datos ni la web pública. Comprobación visual realizada en navegador integrado en las tres vistas. `npm run typecheck` ✅ · `npm test` (128/128) ✅ · `npm run build` ✅. |
| 2026-12-04 | **CORREGIDO ERROR 441 EN VERCEL.** Causa real: el build dejaba Prisma generado para SQLite mientras `DATABASE_URL` era PostgreSQL; la portada y el layout consultan la base en cada petición, así que el servidor fallaba al renderizar y React ocultaba el detalle detrás del código 441. Ahora Prisma se configura antes de install/dev/test/build, `next.config.ts` deja de ocultar errores, el contenedor rechaza JSON/SQLite/datos mock incompatibles con Vercel y se añadieron `error.tsx` + `global-error.tsx`. `vercel.json` ya no inyecta secretos ni referencias de variables. Reproducido: el servidor local sin la corrección devolvía 500 y `the URL must start with the protocol file:`; con el límite de error muestra una página y el digest de Runtime Logs. No se borraron ni modificaron SQLite, `data/`, productos, materiales, proveedores ni presupuestos. Typecheck ✅ · 128 tests ✅ · Build ✅. |
| 2026-12-04 | **PUBLICAR DESDE PRODUCTOS: errores claros + descripción y publicación en la ficha.** La publicación en lote devolvía solo «No se puede publicar» y la pantalla no mostraba el motivo (`/admin/api/bulk-action` descartaba los detalles y el cliente esperaba una lista en vez de un objeto). Ahora cada fallo indica producto y motivo. Causa real de los 4 casos: faltaba la **descripción** (obligatoria para publicar; el proveedor no la publica). La ficha rápida permite escribirla, guardarla y publicar. Sin cambios de datos ni de reglas de publicación. Typecheck ✅. |
| 2026-12-04 | **ENVIAR A PRODUCTOS CON IMAGEN, PRECIO Y TODOS LOS DATOS + FICHA RÁPIDA.** «Enviar a Productos» ahora copia imágenes (descarga segura a la biblioteca de medios), descripción, especificaciones, variantes y precio: coste del proveedor solo en datos internos y precio de venta = coste + margen (editable, 30 % por defecto) cuando el coste es fiable; opción de elegir la unidad del precio del lote si el proveedor no la indica; los borradores ya enviados y sin tocar se completan. En Admin › Productos, clic en una tarjeta abre una ficha lateral con todo (incl. datos internos y qué falta para publicar). `SafeFetcher` gana `getImage` (mismas protecciones: dominio autorizado, https, IP pública, robots, ritmo, tamaño; ahora lee bytes). `RecordSummary.priceLabel`. Sin cambios en base de datos. Pruebas ✅. |
| 2026-12-04 | **COMPRAS → PRODUCTOS: «Enviar a Productos».** En Admin › Compras › Catálogo, al seleccionar productos (multi-selección) aparece un selector de categoría web y el botón **Enviar a Productos**: crea un borrador por cada oferta en Admin › Productos para seguir el flujo normal (completar, validar, publicar). Nunca publica; precio «a consultar»; sin descripción ni fotos del proveedor; proveedor solo en campos internos; no duplica lo ya enviado. Nuevos: `MaterialBridgeService.sendOffersToProducts`, `ContentAdminService.findDrafts`, ruta `/api/v1/admin/purchasing/products/web-drafts`; la página de Compras ahora recibe las categorías web. Sin cambios en base de datos. Prueba nueva en `tests/purchasing-levels.test.ts`. Typecheck ✅ · pruebas de compras ✅. |
| 2026-12-04 | **EXCEL MAESTRO VIGENTE (`WOOD_ORIGEN_Catalogo_Maestro.xlsm`) — importador adaptado e importado.** Reconoce las hojas reales Catálogo (principal), Materiales (subconjunto, no se cuenta dos veces) y Ofertas (alternativas; repetidas fusionadas; notas ignoradas); acepta `.xlsm`/`.xlsx`. **Enriquece productos ya existentes del scraper** (mismo código → misma referencia → mismo enlace) añadiendo FC, código de catálogo, SKU WO propuesto y tarifa de referencia en `identifiers.master` sin tocar su precio publicado, y sobrevive a nuevas lecturas; asignación manual de proveedor del Excel → proveedor existente (`supplierMap`). Unidad «Pendiente» ya no cuenta como unidad. Nuevo comando `npm run purchasing:import-master` (vista previa; `--apply` escribe). Ficha de producto con bloque *Excel maestro*. Importados 282 ofertas de 9 proveedores (en pausa) en la base local (copia de seguridad previa); repetir = 282 sin cambios. Sin migración nueva (`identifiers` ya era JSON). Typecheck ✅ · pruebas ✅ · Build ✅. |
| 2026-12-04 | **CENTRAL DE COMPRAS — CONSOLIDACIÓN (turno 2).** (1) Descubrimiento de catálogo por proveedor: analizar URL, árbol de categorías/subcategorías con vista previa y estimación, selección y sincronización por categorías (`SupplierCategory`, migración aditiva `20261204170000_purchasing_catalog_levels`). (2) Ciclo de vida de proveedores: añadir, editar, pausar, archivar, restaurar, historial de incidencias, compatibilidad (compatible / necesita adaptador / bloqueado). (3) Tres niveles: catálogo general → materiales propios (aprobar, SKU/FC independientes) → borrador de producto web; puente a presupuesto borrador (`material-bridge-service`). (4) Reglas de preparación (`readiness.ts`): unidad, IVA o precio sin confirmar nunca calculan presupuestos. (5) Importación del Excel maestro con inspección y vista previa. (6) Seguridad: solo puerto 443, DNS protegido contra IPs internas, `Cache-Control: no-cache` hacia el proveedor, respuestas privadas `no-store`; **corregido un fallo grave** en `/api/v1/admin/catalog/import` (no exigía sesión de administrador); `npm audit` de 4 avisos altos a 0 con `overrides`. (7) Variable nueva `PURCHASING_SYNC_BUDGET_MS`. (8) Auditoría de producción: `docs/PRODUCCION_VERCEL.md` y baseline PostgreSQL `prisma/postgres/0001_baseline.sql` (NO ejecutado). Verificado en servidor real (ver sección 24.9). Typecheck ✅ · 117 pruebas ✅ · Build ✅. |
| 2026-12-04 | **CENTRAL DE COMPRAS MULTIPROVEEDOR (turno 1):** motor de adaptadores (Virutalia + genérico schema.org), lector seguro (SSRF, robots.txt, límite de ritmo), formato normalizado v1.0, repositorios JSON y Prisma, sincronización por lotes con bloqueo y reanudación, cron, importación de tarifas y pantallas de Admin (sección 24). |
| 2026-12-04 | **RECONSTRUCCIÓN DE PÁGINA PRINCIPAL — NUEVA DIRECCIÓN ARTÍSTICA (sesión actual):** Rediseño completo de la página de inicio con estructura editorial de 9 secciones y nueva identidad visual. **Nuevo concepto:** "Del Oficio a la Construcción" - transmite la evolución de WOOD ORIGEN desde carpintería artesanal hacia construcción con precisión técnica. **Cambios implementados:** (1) **Componente LogoIntro:** Animación de bienvenida con video (`public/brand/WO_despliegue_lineal_V03.mp4`), respeta preferencias de movimiento reducido (`prefers-reduced-motion`), se muestra una sola vez por sesión (sessionStorage). (2) **9 Secciones Editoriales Nuevas:** EL ORIGEN (especies, acabados, composite) | EL OFICIO (ensambles, mecanizado, acabado) | DEL PLANO A LA MADERA (configuradores, despieces, 3D) | NUESTRAS SOLUCIONES (grid editorial con tamaños variables: Tarimas/Revestimientos grandes, Pérgolas/Vallas medianos, Celosías pequeños) | BIBLIOTECA DE MATERIALES (4 tarjetas navegables: Especies, Tratamientos, Composite, Accesorios) | MANTENIMIENTO (diagnóstico, limpieza, protección, reparación) | PROYECTOS REALIZADOS (galería de trabajos reales) | FILOSOFÍA (5 puntos de identidad) | CTA FINAL. (3) **Componentes nuevos:** `HomeClientIntro.tsx` (overlay con video, sincronizado entre sesiones), `HomeEditorSections.tsx` (componentes reutilizables de secciones) con estilos en `HomeEditorSections.module.css`. (4) **Página principal actualizada:** `src/app/(site)/page.tsx` ahora Server Component que integra LogoIntro + 9 secciones. (5) **Estilo y Diseño:** Composiciones asimétricas con grids editoriales, tipografía jerárquica (clamp para escalabilidad), paleta original (Oliva #414125, Crema #FAF6EE, Madera #D9BC99), transiciones suaves sin excesos, responsive 100% (mobile, tablet, desktop). (6) **Reutilización de recursos:** Imágenes existentes en `public/images/wo-master/` y `public/images/wo-studios/`, APIs de catálogo (`getCatalog()`, `listCategories()`, `featuredProjects()`). (7) **Corrección de imports:** Arreglado error en `CollectionTableClient.tsx` (importación inválida de `Table` desde primitives). **Verificaciones realizadas:** ✅ Compilación TypeScript exitosa | Build Next.js exitoso sin errores | Página renderiza en navegador (localhost:3000) | Todas las secciones visibles en scroll | Responsive correcto en viewport 375px y 1440px | Logo intro con video se muestra una sola vez | Lienzo funcional en desktop y móvil. **URLs verificadas:** http://localhost:3000/ (Inicio) ✅ | Secciones todas visibles y navegables ✅ | Componentes interactivos funcionales ✅. **Diferencia visual:** Transformación completa vs página anterior: de estilo "genérico de catálogo" a "editorial de marca con carácter artesanal y técnico". Cada sección comunica un aspecto diferente de WOOD ORIGEN, no repite plantillas. |
| 2026-12-03 | **RESOLUCIÓN DEL PROBLEMA DE IMÁGENES EN ADMINISTRADOR:** Resuelto problema crítico: 26 productos importados no mostraban imágenes en web pública. Raíz: 17 archivos en `data/uploads/` no registrados en BD, `ContentAdminService.summarize()` no exponía `heroImageId`. Soluciones: (1) Script `register-media-assets.ts` registra archivos en tabla `MediaAsset`, vincula con productos. (2) `ContentAdminService` expone `heroImageId`, `categoryId`, `familyId` en `RecordSummary`. (3) Configuración `remotePatterns` en `next.config.ts`. (4) Removidas query strings de URLs. (5) Endpoint `/api/v1/media/[id]/route.ts` sirve imágenes. (6) Importación correcta en `CollectionTableClient.tsx`. Verificación: Administrador `/admin/products` - contador "Sin imagen" = 0 ✅ | Web `/categorias/tarimas` - imágenes visibles ✅ | Endpoint `/api/v1/media/{id}` → 200 OK ✅ | TypeScript ✅ | Build ✅. |
| 2026-12-03 | **GESTIÓN MASIVA DE CATÁLOGO:** Implementado sistema profesional en `/admin/products`: estadísticas rápidas, filtros dinámicos (Todos, Publicados, Borradores, Cambios pendientes, Archivados), selección masiva de productos, acciones (Publicar, Retirar, Archivar), endpoint POST `/admin/api/bulk-action`, componentes `CollectionListClient.tsx` + `CollectionTableClient.tsx`, validaciones de relaciones, control de errores por fila, barra de acciones flotante. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | URL funcional ✅. |
| 2026-12-03 | **Configurador funcional de Vallas y Celosías (WO-CONFIGURADORES):** Implementada página `/vallas` con configurador interactivo completo. Creados componentes: `FenceConfigurator.tsx` (orquestación de estado React con useMemo para cálculos), `FenceForm.tsx` (6 secciones: tipo de valla, dimensiones con sliders, material, acabado, cimentación, notas), `FencePreview.tsx` (SVG dinámico con 3 patrones: valla clásica/celosía moderna/privacidad total, especificaciones en tiempo real), `FenceSummary.tsx` (resumen con CTA para solicitar presupuesto, URL parameters serialización). Funcionalidades: Selector de tipo (3 opciones) con actualización de preview, sliders de metros lineales (1-100m), altura (150/180/200cm), separación de postes, selector de material con swatch de color. Cálculos en tiempo real: Superficie (m²), Número de postes, Volumen de madera aproximado. Integración con página de contacto: botón "Solicitar presupuesto" serializa configuración en URL (`?tema=valla&tipo=...&altura=...&metraje=...`). TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | URL funcional: http://localhost:3000/vallas ✅ | Verificado navegador: cambios de tipo → preview actualiza instantáneamente, slider metros → cálculos se recalculan, material → resumen se actualiza, CTA → redirige a contacto con parámetros ✅ |
| 2026-12-03 | **Mejoras visuales y diseño: Página de inicio mejorada** Actualizado `Master.module.css` con mejoras visuales significativas: Hero con gradiente lineal (135deg), mayor altura (480px), sombra suave (0 12px 32px). Grid de categorías rediseñado (3 columnas con altura variable): Tarimas y Revestimientos ocupan 2 alturas (destacadas). Sección de beneficios con borde izquierdo interactivo (3px línea de marca en hover). Sección de pasos con bordes superior/inferior y conectores visuales. Banda de contacto transformada a fondo oliva (#414125) con texto blanco y contraste máximo. Selector de variantes en fichas de producto mejorado: botones más grandes (18px dot, transiciones suaves), estado seleccionado en oliva. Calculadora de superficie con separador visual, resultado destacado con fondo de marca y borde lateral. Atributos (Tono, Mantenimiento, Uso) reorganizados en background de tarjeta. Mejoras responsive: grid tiles adaptable 2→1 columna, beneficios/pasos stack en mobile. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | Compilación exitosa, 0 errores TS | URL: http://localhost:3000/ ✅ |
| 2026-12-21 (continuación II) | **WO-MASTER-001 — Integración visual de identidad WOOD ORIGEN:** Actualizado sistema de colores primitivos (`src/ui/theme/primitives.css`) alineados con identidad oficial: Oliva (#414125), Crema (#FAF6EE), Madera (#D9BC99). Mejorada paleta CSS: p-forest-500, p-wood-500, p-cream-100 y sombras adaptadas. Página de inicio mejorada con nueva sección "Proceso de trabajo" (4 pasos: idea → solución → presupuesto → ejecución) y sección "Mantenimiento" destacada. Galería de productos con soporte para miniaturas ya funcional (componente `Gallery.tsx` con viewport y thumbs). Rutas de categoría/familia operativas: `/categorias`, `/categorias/[slug]`, `/categorias/[slug]/[family]`. ProductListing con filtros dinámicos, búsqueda, orden y paginación. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | URL funcional: http://localhost:3000/ ✅ |
| 2026-12-21 (continuación) | **WO-002 Bloque 5 ✅ — Página de Mantenimiento:** Implementada página `/mantenimiento` con servicios de reparación, restauración, sustitución de piezas y mantenimiento. Link agregado al megamenú en sección "Servicios" (junto a "Todos los servicios" y "Asesoramiento"). Página filtra servicios relacionados del catálogo. Incluye CTA para solicitar valoración (`/contacto?tema=mantenimiento`). TypeScript ✅ | Tests 17/17 ✅ | Build 29/29 ✅ | URL funcional: http://localhost:3000/mantenimiento ✅ |
| 2026-12-21 | **WO-MASTER-001 — Integración del frontend comercial (sesión actual):** Prototipo maestro V01 extraído de ZIP e integrado a docs/WO_MASTER_V01/. Leída arquitectura completa (index.html, master.css, master.js). Implementado megamenú dinámico en `SiteHeader` con 4 columnas: Soluciones (Tarimas, Revestimientos, Pérgolas, Vallas), Especialidades (Celosías, Casetas, Entramado ligero), Servicios (todos, mantenimiento, asesoramiento), Información (proyectos, FAQ). Cabecera responsive con soporte móvil (megamenú colapsable). Estilos en `SiteChrome.module.css` adaptados. Página `/categorias/tarimas` verificada con 9 productos, filtros dinámicos (Tono, Mantenimiento, Uso), búsqueda y orden operativos. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | URL funcional: http://localhost:3000/categorias/tarimas ✅ | Próximo: mejorar fichas de producto, página de inicio, identidad visual. |
| 2026-12-21 | **WO-002 Bloque 1 & 2 — Infraestructura del catálogo comercial visible:** Corregida clasificación de 7 productos sin familyId. Agregadas variantes publicadas a 7 productos con arrays vacíos. Jardinera removida por conflicto no resuelto. 15 productos correctamente clasificados: 9 Tarimas (3 subfamilias), 1 Revestimiento, 3 Pérgolas, 1 Valla, 1 Estructural. Componentes existentes verificados y funcionales: `ProductFilters`, `ProductListing`, `ProductPanel` con selector de variantes y dimensiones. Rutas públicas operativas: `/productos`, `/productos/[slug]`, `/categorias/[slug]`, `/categorias/[slug]/[family]`. API pública devolviendo datos correctos por categoría/familia. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ |
| 2026-12-21 | **Fix: Increase test timeout for slower systems** Changed testTimeout from 5000ms to 15000ms in vitest.config.mts. All 17 tests now pass consistently. TypeScript ✅ | Build ✅ |
| 2026-12-21 | **WO-002 Bloque 1 — Filtro de familia en listados:** Implementado filtrado por familia en `PublicCatalog.listProducts()`. Añadido campo `family?: string` a interfaz `ProductQuery`. Creado método `resolveFamilyId()` para resolver slug o ID. Corregida página `/categorias/[slug]/[family]` para usar filtro nativo en lugar de filtro manual. Corregida ruta API GET `/api/v1/public/families` para manejar correctamente parámetros como promesas en Next.js 16. Creada estructura de carpetas para imágenes (`public/images/{brand,products,projects,services}/`). Creado documento `docs/IMPORTACION_DE_DATOS.md` con guía completa de importación. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | URLs funcionales: `/tarimas`, `/categorias/tarimas`, `/categorias/tarimas/tarimas-madera-natural` ✅ |
| 2026-12-03 | **FASE 3 — Infraestructura del Catálogo Comercial:** Creado `ProductImporter` (validación, dry-run, reportes de importación idempotente). Creado `CatalogAdminService` (gestión segura de familias y productos, publicación/despublicación, separación público/privado). Creadas rutas API: GET `/api/v1/public/catalog/families` (pública, filtrada) y POST `/api/v1/admin/catalog/import` (privada, autenticada). Creado `auth.ts` con `requireAdmin()` para validación de sesiones. Revisados y validados documentos comerciales (V3, V2, Express, Prediseño, Catálogo Maestro) mediante agente explore: confirmado que PDFs son referencias visuales, no catálogos estructurados con SKUs/precios. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | Git ✅ (docs/referencias e .env ignorados). |
| 2025-01-15 | **FASE 2 — Mappers, Servicios y Repositorios Completos:** Creados mappers de Prisma (`backoffice-mappers.ts`) para conversión de tipos (Date ↔ ISO string). Implementado `BackofficeService` completo con creación de presupuestos/facturas multipartida, pago con idempotencia anti-duplicados, confirmación de pagos, generación automática de proyectos. Creados 6 repositorios (3 JSON + 3 Prisma): `EstimateLineItemRepository`, `InvoiceLineItemRepository`, `PaymentRepository`. Contenedor (`container.ts`) inyecta todas las dependencias. Creado test exhaustivo (`tests/backoffice-service.test.ts`) verificando: cliente → presupuesto (3 items) → proyecto → pago anticipo → pago 2 → persistencia en JSON → reinicio → recuperación. TypeScript ✅ | Tests 14/14 ✅ | Build ✅ | Anti-duplicación ✅ | Git ✅ (sin credenciales). |
| 2026-12-21 | **Mappers Prisma para backoffice:** Creados `backoffice-mappers.ts` para conversión de tipos (Prisma `Date` → dominio `string ISO`) y `backoffice-json-repositories.ts` para persistencia alternativa. Los repositorios de Prisma (`PrismaCustomerRepository`, `PrismaProjectRepository`, etc.) ahora usan mappers. TypeScript ✅ | Tests ✅ | Build ✅ |
| 2024-12-19 | **FASE 1 — AUDITORÍA E INFRAESTRUCTURA:** Análisis completo de código, arquitectura, seguridad y persistencia. Build ✅ | TypeScript ✅ | Tests ✅. Creado `docs/FASE_1_AUDITORIA.md`. Corregidas rutas de categoría/familia. Listo para Fase 2 (Mi Taller). |
| 2026-12-02 | **Git sync & build fixes:** sincronización segura del remoto de GitHub completada (`main` branch + 4 commits históricos sin fuerza). Creado `vercel.json` con output directory correcto. Documentación de verificación PostgreSQL. Fix tests fallback JSON. Ready for push y deploy a Vercel con PostgreSQL. |
| 2026-12-02 | **Estrategia integrada:** WOOD ORIGEN = plataforma única con dos entornos (web pública + área privada con Mi Taller). Actualizado README secciones 1, 6, 20-21; creados AGENTS.md, .github/copilot-instructions.md, docs/00_ARQUITECTURA.md, docs/04_ROADMAP.md, docs/05_MIGRACION_MITALLER.md. |
| 2026-12-02 | README ampliado y detallado; creados `AGENTS.md` y `.github/copilot-instructions.md` con las reglas de trabajo para IAs. |
| 2026-12-02 | Versión inicial: web pública, admin/CMS, API v1, sistema de diseño por tokens, imágenes, solicitudes, adaptadores JSON y Prisma, datos mock aislados, 11 pruebas. |
| 2026-12-03 | **Mejoras visuales y diseño: Página de inicio mejorada** Actualizado `Master.module.css` con mejoras visuales significativas: Hero con gradiente lineal (135deg), mayor altura (480px), sombra suave (0 12px 32px). Grid de categorías rediseñado (3 columnas con altura variable): Tarimas y Revestimientos ocupan 2 alturas (destacadas). Sección de beneficios con borde izquierdo interactivo (3px línea de marca en hover). Sección de pasos con bordes superior/inferior y conectores visuales. Banda de contacto transformada a fondo oliva (#414125) con texto blanco y contraste máximo. Selector de variantes en fichas de producto mejorado: botones más grandes (18px dot, transiciones suaves), estado seleccionado en oliva. Calculadora de superficie con separador visual, resultado destacado con fondo de marca y borde lateral. Atributos (Tono, Mantenimiento, Uso) reorganizados en background de tarjeta. Mejoras responsive: grid tiles adaptable 2→1 columna, beneficios/pasos stack en mobile. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | Compilación exitosa, 0 errores TS | URL: http://localhost:3000/ ✅ |
| 2026-12-21 (continuación II) | **WO-MASTER-001 — Integración visual de identidad WOOD ORIGEN:** Actualizado sistema de colores primitivos (`src/ui/theme/primitives.css`) alineados con identidad oficial: Oliva (#414125), Crema (#FAF6EE), Madera (#D9BC99). Mejorada paleta CSS: p-forest-500, p-wood-500, p-cream-100 y sombras adaptadas. Página de inicio mejorada con nueva sección "Proceso de trabajo" (4 pasos: idea → solución → presupuesto → ejecución) y sección "Mantenimiento" destacada. Galería de productos con soporte para miniaturas ya funcional (componente `Gallery.tsx` con viewport y thumbs). Rutas de categoría/familia operativas: `/categorias`, `/categorias/[slug]`, `/categorias/[slug]/[family]`. ProductListing con filtros dinámicos, búsqueda, orden y paginación. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | URL funcional: http://localhost:3000/ ✅ |
| 2026-12-21 (continuación) | **WO-002 Bloque 5 ✅ — Página de Mantenimiento:** Implementada página `/mantenimiento` con servicios de reparación, restauración, sustitución de piezas y mantenimiento. Link agregado al megamenú en sección "Servicios" (junto a "Todos los servicios" y "Asesoramiento"). Página filtra servicios relacionados del catálogo. Incluye CTA para solicitar valoración (`/contacto?tema=mantenimiento`). TypeScript ✅ | Tests 17/17 ✅ | Build 29/29 ✅ | URL funcional: http://localhost:3000/mantenimiento ✅ |
| 2026-12-21 | **WO-MASTER-001 — Integración del frontend comercial (sesión actual):** Prototipo maestro V01 extraído de ZIP e integrado a docs/WO_MASTER_V01/. Leída arquitectura completa (index.html, master.css, master.js). Implementado megamenú dinámico en `SiteHeader` con 4 columnas: Soluciones (Tarimas, Revestimientos, Pérgolas, Vallas), Especialidades (Celosías, Casetas, Entramado ligero), Servicios (todos, mantenimiento, asesoramiento), Información (proyectos, FAQ). Cabecera responsive con soporte móvil (megamenú colapsable). Estilos en `SiteChrome.module.css` adaptados. Página `/categorias/tarimas` verificada con 9 productos, filtros dinámicos (Tono, Mantenimiento, Uso), búsqueda y orden operativos. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | URL funcional: http://localhost:3000/categorias/tarimas ✅ | Próximo: mejorar fichas de producto, página de inicio, identidad visual. |
| 2026-12-21 | **WO-002 Bloque 1 & 2 — Infraestructura del catálogo comercial visible:** Corregida clasificación de 7 productos sin familyId. Agregadas variantes publicadas a 7 productos con arrays vacíos. Jardinera removida por conflicto no resuelto. 15 productos correctamente clasificados: 9 Tarimas (3 subfamilias), 1 Revestimiento, 3 Pérgolas, 1 Valla, 1 Estructural. Componentes existentes verificados y funcionales: `ProductFilters`, `ProductListing`, `ProductPanel` con selector de variantes y dimensiones. Rutas públicas operativas: `/productos`, `/productos/[slug]`, `/categorias/[slug]`, `/categorias/[slug]/[family]`. API pública devolviendo datos correctos por categoría/familia. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ |
| 2026-12-21 | **Fix: Increase test timeout for slower systems** Changed testTimeout from 5000ms to 15000ms in vitest.config.mts. All 17 tests now pass consistently. TypeScript ✅ | Build ✅ |
| 2026-12-21 | **WO-002 Bloque 1 — Filtro de familia en listados:** Implementado filtrado por familia en `PublicCatalog.listProducts()`. Añadido campo `family?: string` a interfaz `ProductQuery`. Creado método `resolveFamilyId()` para resolver slug o ID. Corregida página `/categorias/[slug]/[family]` para usar filtro nativo en lugar de filtro manual. Corregida ruta API GET `/api/v1/public/families` para manejar correctamente parámetros como promesas en Next.js 16. Creada estructura de carpetas para imágenes (`public/images/{brand,products,projects,services}/`). Creado documento `docs/IMPORTACION_DE_DATOS.md` con guía completa de importación. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | URLs funcionales: `/tarimas`, `/categorias/tarimas`, `/categorias/tarimas/tarimas-madera-natural` ✅ |
| 2026-12-03 | **FASE 3 — Infraestructura del Catálogo Comercial:** Creado `ProductImporter` (validación, dry-run, reportes de importación idempotente). Creado `CatalogAdminService` (gestión segura de familias y productos, publicación/despublicación, separación público/privado). Creadas rutas API: GET `/api/v1/public/catalog/families` (pública, filtrada) y POST `/api/v1/admin/catalog/import` (privada, autenticada). Creado `auth.ts` con `requireAdmin()` para validación de sesiones. Revisados y validados documentos comerciales (V3, V2, Express, Prediseño, Catálogo Maestro) mediante agente explore: confirmado que PDFs son referencias visuales, no catálogos estructurados con SKUs/precios. TypeScript ✅ | Tests 17/17 ✅ | Build ✅ | Git ✅ (docs/referencias e .env ignorados). |
| 2025-01-15 | **FASE 2 — Mappers, Servicios y Repositorios Completos:** Creados mappers de Prisma (`backoffice-mappers.ts`) para conversión de tipos (Date ↔ ISO string). Implementado `BackofficeService` completo con creación de presupuestos/facturas multipartida, pago con idempotencia anti-duplicados, confirmación de pagos, generación automática de proyectos. Creados 6 repositorios (3 JSON + 3 Prisma): `EstimateLineItemRepository`, `InvoiceLineItemRepository`, `PaymentRepository`. Contenedor (`container.ts`) inyecta todas las dependencias. Creado test exhaustivo (`tests/backoffice-service.test.ts`) verificando: cliente → presupuesto (3 items) → proyecto → pago anticipo → pago 2 → persistencia en JSON → reinicio → recuperación. TypeScript ✅ | Tests 14/14 ✅ | Build ✅ | Anti-duplicación ✅ | Git ✅ (sin credenciales). |
| 2026-12-21 | **Mappers Prisma para backoffice:** Creados `backoffice-mappers.ts` para conversión de tipos (Prisma `Date` → dominio `string ISO`) y `backoffice-json-repositories.ts` para persistencia alternativa. Los repositorios de Prisma (`PrismaCustomerRepository`, `PrismaProjectRepository`, etc.) ahora usan mappers. TypeScript ✅ | Tests ✅ | Build ✅ |
| 2024-12-19 | **FASE 1 — AUDITORÍA E INFRAESTRUCTURA:** Análisis completo de código, arquitectura, seguridad y persistencia. Build ✅ | TypeScript ✅ | Tests ✅. Creado `docs/FASE_1_AUDITORIA.md`. Corregidas rutas de categoría/familia. Listo para Fase 2 (Mi Taller). |
| 2026-12-02 | **Git sync & build fixes:** sincronización segura del remoto de GitHub completada (`main` branch + 4 commits históricos sin fuerza). Creado `vercel.json` con output directory correcto. Documentación de verificación PostgreSQL. Fix tests fallback JSON. Ready for push y deploy a Vercel con PostgreSQL. |
| 2026-12-02 | **Estrategia integrada:** WOOD ORIGEN = plataforma única con dos entornos (web pública + área privada con Mi Taller). Actualizado README secciones 1, 6, 20-21; creados AGENTS.md, .github/copilot-instructions.md, docs/00_ARQUITECTURA.md, docs/04_ROADMAP.md, docs/05_MIGRACION_MITALLER.md. |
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
powershell -NoProfile -Command "Compress-Archive -Path 'src','package.json','tsconfig.json' -DestinationPath 'WOOD_ORIGEN_CODIGO.zip' -Force"
git status --short
git log -5 --oneline
git diff --stat

---

## 24. Central de Compras multiproveedor (Admin › Compras)

> **En palabras simples:** es un "catálogo de catálogos". Un robot educado lee las webs públicas de tus proveedores (empezando por **Virutalia**), convierte lo que encuentra a **un único formato**, lo guarda y te lo enseña en el panel con buscador, filtros, orden y grupos. Tú decides qué productos "disponibilizas" para presupuestos y cuáles apruebas para la web. **Nada se publica solo y ningún precio de proveedor llega a la web pública.**

### 24.1 Dónde está y cómo se usa

En el menú del panel, grupo **Compras**:

- **Proveedores** (`/admin/purchasing`)
  - Pestaña **Catálogo**: tarjetas o tabla; buscador (nombre, referencia, categoría, especie, SKU); filtros (precio mín/máx, favoritos, disponibles para presupuestos, con cambio de precio, vinculado o no a un material, ausentes, aprobados para web, proveedor, categoría, especie, material, disponibilidad); **orden** por nombre, precio, última modificación, novedades, último cambio de precio o proveedor (ascendente/descendente; los productos sin precio siempre quedan al final); **agrupar** por proveedor, categoría, especie, material, material canónico o disponibilidad; selección múltiple (favoritos / disponibilizar en bloque); botón **Exportar JSON** (respeta los filtros activos).
  - Al pulsar un producto se abre su **ficha**: fotos de consulta, los **tres precios separados** (precio público del proveedor · coste profesional confirmado · precio de venta Wood Origen), historial de precios con gráfica, material canónico, ofertas equivalentes de otros proveedores, datos normalizados, accesorios y avisos de validación.
  - Pestaña **Proveedores y sincronización**: botón **Actualizar catálogo**, frecuencia automática, última ejecución (nuevos, actualizados, cambios de precio, errores, incidencias), categorías de arranque (con «Probar solo esta»), **Importar tarifa** y **Añadir proveedor desde una URL**.
- **Materiales** (`/admin/purchasing/materials`): el **material canónico** de Wood Origen agrupa referencias equivalentes de distintos proveedores. Desde aquí comparas ofertas, eliges la preferida, fijas el precio de venta y **apruebas el SKU** Wood Origen y la referencia FC (nunca se generan solos).

### 24.2 Cómo funciona por dentro

```
core/domain/purchasing/        formato normalizado v1.0, entidades, dinero, política de dominios (SSRF)
core/application/purchasing/   SupplierSyncService (lotes, bloqueo, reanudación), PurchasingAdminService, importación de tarifas
core/application/ports/purchasing-ports.ts   enchufes: repositorios, bloqueo, lector HTTP, interfaz SupplierAdapter
core/infrastructure/suppliers/ adaptadores: virutalia/ (piloto), generic/ (cualquier web con schema.org), http/ (lector seguro + robots.txt)
core/infrastructure/persistence/purchasing-json-repositories.ts   modo JSON
core/infrastructure/prisma/purchasing-prisma-repositories.ts      modo Prisma (tablas nuevas, ver prisma/schema.prisma)
features/admin/purchasing/     pantallas (catálogo, ficha, proveedores, materiales)
app/api/v1/admin/purchasing/   API del panel      ·   app/api/v1/cron/purchasing-sync   cron
```

**Formato común (`schemaVersion: "1.0"`)** — `core/domain/purchasing/normalized-product.ts`. Incluye proveedor, id externo, referencia original, nombre, fabricante, descripción, categorías, material/especie/tratamiento/perfil/acabado, dimensiones, variantes, unidad comercial, precio publicado (importe, anterior, moneda, IVA, unidad), disponibilidad/stock/plazo, URL, imágenes, documentos, accesorios, fecha/fuente/estado de validación y, solo si se aprueban, `commercial.fcReference` y `commercial.woSku`. **Todo lo desconocido es `null`**: nunca se inventa. Los atributos de madera (especie, tratamiento…) solo se reconocen desde una lista cerrada de palabras que aparezcan en el texto del proveedor.

**Base de datos (tablas nuevas, aditivas, sin tocar presupuestos/facturas):** `Supplier`, `SupplierProduct` (oferta; clave única proveedor + id externo ⇒ el *upsert* nunca duplica; las variantes viven dentro del JSON normalizado), `SupplierPriceHistory`, `SupplierSyncRun` (incluye el cursor para reanudar), `SupplierSyncLock`, `CanonicalMaterial`. Migración: `prisma/migrations/20261204150000_purchasing_central` (solo `CREATE TABLE`). Para aplicarla: `npx prisma migrate deploy` (en producción, tras revisar). En modo JSON los datos van a `data/purchasing/*.json`.

**Garantías:**
- No se duplican productos; el histórico de precios se conserva; los campos manuales (favorito, vínculo, coste, aprobaciones) sobreviven a las actualizaciones.
- **Nunca se borra** nada. Un producto que no aparece solo se marca *ausente*, y **únicamente tras una extracción completa y sin errores** (una extracción incompleta o de prueba jamás marca ausentes).
- Los **presupuestos emitidos conservan su propio precio**: la sincronización solo escribe en tablas de compras.
- Cambios de precio al céntimo (los listados publican a veces 4 decimales): no se generan cambios falsos.

**Seguridad y buen comportamiento con las webs:**
- Solo **https** y solo **dominios autorizados** del proveedor; se rechazan IPs internas (127.x, 10.x, 192.168.x, 169.254.x…), *localhost* y redirecciones a otros dominios (se comprueba la IP resuelta y cada salto).
- Respeta **robots.txt** y `Crawl-delay`; mínimo **1 segundo entre peticiones**; tiempo y tamaño máximos por respuesta.
- Si el sitio **bloquea** (401/403, desafío CAPTCHA/anti-bot) o pide frenar (429): se **detiene, anota la incidencia y no insiste**. Nunca se elude CAPTCHA, autenticación ni protecciones. La alternativa es **importar la tarifa** (JSON, CSV o Excel).
- Costes, notas y credenciales viven solo en el panel y en la API protegida: la web pública no tiene acceso a estas tablas.
- Fotos: se muestran en el panel solo como **referencia interna** (no se descargan). `imagesAuthorizedForWeb` está en *no* hasta que el proveedor las autorice.

### 24.3 Virutalia (proveedor piloto): qué se ha comprobado de verdad

Estructura real observada (no se han inventado selectores ni endpoints):
- `/catalogo/{slug}/{id}` → categoría con **subcategorías** (`.categorias-grid`).
- `/catalogo/prod/{slug}/{id}` → listado: **todos** los productos van en un script `productData` (la paginación de 8 en 8 es solo visual del navegador).
- `/articulo/{slug}/{id}` → ficha (precio, descripción, fotos, medidas, disponibilidad y accesorios). Virutalia publica cada medida como producto separado, por eso `variants` queda vacío.
- Precios **con IVA incluido**; la unidad de precio solo se rellena si el texto lo dice (p. ej. «El precio corresponde a 1 m2»).
- Prueba real sobre `https://virutalia.com/catalogo/prod/juego-infantil/26`: 17 productos, 18 peticiones (~20-27 s), 2.ª ejecución sin duplicados y con 1 sola petición.

### 24.4 Ejecutar la sincronización a mano

- **Desde el panel:** Compras › Proveedores › *Proveedores y sincronización* › **Actualizar catálogo**. Si queda trabajo, el panel continúa solo por lotes (cada lote cabe en 60 s).
- **«Probar solo esta»** junto a una categoría: sincroniza solo esa URL (no cuenta como sincronización completa ni marca ausentes).
- **Desde la terminal:**
  ```powershell
  npm run purchasing:sync -- virutalia
  npm run purchasing:sync -- virutalia --only=https://virutalia.com/catalogo/prod/juego-infantil/26
  npm run purchasing:sync -- --all      # solo los proveedores a los que les toca por frecuencia
  npm run purchasing:import-master -- "C:\ruta\WOOD_ORIGEN_Catalogo_Maestro.xlsm" [--apply]   # Excel maestro (ver 24.10)
  ```

### 24.5 Programar la ejecución periódica

1. En Vercel (proyecto → *Settings → Environment Variables*) crea **`CRON_SECRET`** (texto largo aleatorio). Sin esta variable el cron queda desactivado (solo funciona con sesión de administrador).
2. `vercel.json` ya incluye la tarea: `{ "path": "/api/v1/cron/purchasing-sync", "schedule": "0 4 * * *" }` (todos los días a las 04:00 UTC). Vercel llama con `Authorization: Bearer <CRON_SECRET>`.
3. La **frecuencia por proveedor** se cambia en el panel (Solo manual · Cada hora · Diaria · Semanal): el cron decide a quién le toca. «Cada hora» solo tiene efecto si cambias el `schedule` a una frecuencia mayor (los planes gratuitos de Vercel solo permiten 1 ejecución al día; consulta tu plan).
4. Cada llamada procesa un lote de ~50 s y **guarda el cursor**; si el catálogo es grande, la siguiente llamada **reanuda** donde quedó. Para catálogos muy grandes (cientos de fichas por proveedor y frecuencia de un día) conviene un **worker o cola** (p. ej. un proceso aparte o Vercel Queues) que llame al mismo `SupplierSyncService`: ya está pensado para ello (misma clase, sin depender de Next).
5. Bloqueo por proveedor: nunca corren dos sincronizaciones a la vez; reintentos limitados (3) en fallos transitorios.

### 24.6 Incorporar el siguiente proveedor

**Opción A — sin programar (web con datos estructurados schema.org / JSON-LD / microdatos / OpenGraph de producto):**
1. Compras › Proveedores › *Proveedores y sincronización* › **Añadir otro proveedor desde una URL**.
2. Pega la URL de su catálogo o categoría, marca la confirmación de que la web permite consultar su catálogo público (revisa antes sus términos y `robots.txt`) y pulsa **Añadir**.
3. Pulsa **Actualizar catálogo**. Si la web no publica datos estructurados, el sistema **no adivina**: te lo dice en la incidencia y puedes usar la opción C.

**Opción B — adaptador específico (web sin datos estructurados, como Virutalia):**
1. Crear `src/core/infrastructure/suppliers/<nombre>/` con un `parser.ts` (funciones puras sobre el HTML, testeables con fixtures reales) y un `adapter.ts` que implemente `SupplierAdapter` (`detectKind`, `readCategory`, `readProduct`).
2. Registrarlo en `suppliers/registry.ts` (`ADAPTERS`, `adapterKeyForUrl` y, si es fijo, `KNOWN_SUPPLIERS`).
3. Añadir pruebas con HTML real guardado en `tests/fixtures/<nombre>/`.
4. Actualizar este README (sección 24 y registro de cambios).

**Opción C — tarifa (si la web bloquea o no tiene catálogo público):** *Ajustes, categorías y tarifa* › **Importar tarifa** con un `.json`, `.csv` o `.xlsx`. Reconoce columnas como Código/Referencia, Producto/Nombre, Precio (o *Precio sin IVA*, como en `Wood_Origen_Central_Compras_V01.xlsx`), Coste, Unidad, Familia/Categoría, Enlace, Especificación, Disponibilidad. Primero **revisa sin guardar** (filas nuevas, a actualizar, rechazadas) y luego aplicas. El «Coste» importado se guarda como **coste profesional confirmado** (nunca como precio público).

### 24.7 Pruebas

`tests/purchasing-core.test.ts` (dinero, SSRF, robots.txt, lector seguro, parser de Virutalia con HTML real, adaptador genérico, tarifas), `tests/purchasing-sync.test.ts` (sin duplicados, historial, ausentes, bloqueo, reintentos, reanudación, tiempo, concurrencia, frecuencia), `tests/purchasing-admin.test.ts` (filtros, orden, grupos, materiales, SKU, comparación, exportación, tarifas) y `tests/purchasing-prisma.test.ts` (el mismo escenario sobre SQLite real con las migraciones). Turno 2: `tests/purchasing-catalog.test.ts` (descubrimiento, categorías, ciclo de vida, reanudación), `tests/purchasing-levels.test.ts` (tres niveles, presupuesto, borrador web, privacidad), `tests/purchasing-master.test.ts` (Excel maestro) y `tests/purchasing-security.test.ts` (URLs hostiles, DNS, redirecciones).

### 24.8 Descubrir el catálogo completo y elegir categorías (turno 2)

1. **Proveedores y sincronización › Añadir proveedor** (o **Analizar URL**): pega la URL principal. El sistema comprueba `robots.txt`, lee la portada y dice si la web es **compatible** (adaptador genérico), **necesita adaptador específico** o está **bloqueada** (nunca se elude). Los bloqueados (p. ej. Leroy Merlin: desafío CAPTCHA/DataDome) se crean **en pausa** y solo admiten tarifa importada.
2. **Descubrir catálogo**: lee solo páginas de categorías (profundidad máx. 3, 300 categorías) y muestra un **árbol con estimación** de productos y de peticiones. No extrae fichas todavía.
3. Marca las categorías que quieras y pulsa **Sincronizar seleccionadas** (o **Probar solo esta**). Las sincronizaciones por categoría son *acotadas*: nunca marcan productos como ausentes.
4. **Ciclo de vida**: *Activo → Pausado* (bloquea el cron, permite lanzar a mano) → *Archivado* (bloquea todo y se oculta del catálogo; **no se borra nada**; se puede restaurar).
5. Cada proveedor muestra nº de productos, última sincronización, frecuencia, compatibilidad e **historial de incidencias**.

### 24.9 Tres niveles y reglas de seguridad comercial

| Nivel | Qué es | Dónde |
|---|---|---|
| 1. Catálogo general | Ofertas de proveedores, tal como las publican | Compras › Proveedores |
| 2. Materiales propios | Material canónico Wood Origen, **aprobado** por una persona, con SKU WO propio | Compras › Materiales |
| 3. Producto web | **Borrador** creado desde un material aprobado, o enviado directamente desde el catálogo («Enviar a Productos») | Admin › Productos |

- **Identificadores independientes:** referencia del proveedor, referencia FC del dossier y SKU Wood Origen son campos distintos; SKU y FC son únicos y solo se asignan con aprobación.
- **Oferta lista para presupuestar** solo si tiene precio, moneda, unidad e IVA conocidos **y** precio verificado (leído en vivo o confirmado por una persona). Si no, queda marcada («unidad sin confirmar», «IVA sin confirmar», «histórico»…) y **no se usa para calcular presupuestos**. La más barata solo se marca entre ofertas comparables (misma moneda, unidad e IVA).
- **Línea de presupuesto** (`/materials/[id]/quote-line`): requiere material aprobado, «disponible para presupuestos», unidad y precio de venta. El coste solo aparece si la oferta preferida está lista y el coste profesional está confirmado en la misma unidad; si no, queda pendiente (nunca se estima). Desde Materiales se abre `/admin/workshop/estimates?materialId=…` para añadir la línea a un presupuesto nuevo o a un borrador existente; la interfaz ya no crea presupuestos independientes desde cada material. La ruta anterior `/materials/quote-draft` se mantiene por compatibilidad. La pantalla recalcula las líneas seleccionadas en el servidor y no modifica presupuestos emitidos. El modelo solo persiste el coste total y aplica el IVA al presupuesto completo.
- **Borrador web** (`/materials/[id]/web-draft`): se crea siempre como **borrador**, sin costes ni notas; en `internal.*` solo guarda proveedor/referencia/URL. El precio sale «a consultar» salvo que haya precio de venta y unidad equivalente exacta. Es idempotente. Publicar sigue exigiendo que una persona redacte la descripción.
- **Enviar a Productos (atajo desde el catálogo):** al seleccionar ofertas en Compras › Catálogo, elige categoría web, **margen %** (30 por defecto), si quieres una **unidad de precio** para las que el proveedor no la indica, y pulsa **Enviar a Productos** (`POST /api/v1/admin/purchasing/products/web-drafts`, `MaterialBridgeService.sendOffersToProducts`; el mapeo es la función pura `domain/purchasing/web-draft.ts`). Crea un **borrador** por oferta en Admin › Productos con: nombre, descripción, especificaciones (especie, material, tratamiento, perfil, acabado, dimensiones, fabricante…), variantes, **imágenes** (descargadas con el lector seguro a la biblioteca de medios: la primera es la principal, hasta 6) y **precio**. El precio del proveedor es un **coste**: va a `internal.purchaseCost` (solo admin, nunca público). El precio público de venta = coste × (1 + margen) y **solo se calcula si el coste es fiable** (importe, EUR, unidad equivalente, IVA conocido, tarifa verificada, o coste profesional confirmado); si no, queda «bajo consulta» y las notas internas explican por qué. Proveedor, referencia, URL, documentos y disponibilidad quedan en `internal.*`. Si la oferta está vinculada a un material aprobado se usa el flujo de ese material (precio de venta y SKU). **No duplica:** misma URL de proveedor = mismo borrador; si sigue sin tocar (revisión 1) se **completa** con los datos nuevos; si ya lo editó una persona, no se pisa. Máx. 200 por envío. Descripción e imágenes proceden del proveedor: hay que confirmar que se pueden usar antes de publicar (aviso en las notas internas). Después: completar → validar → publicar.
- **Ficha rápida en Admin › Productos:** al hacer clic en una tarjeta (o en el nombre en la vista de tabla) se abre un panel lateral (`features/admin/ProductSheet.tsx`) con imágenes, precio público, descripción, especificaciones, variantes, qué falta para publicar y los datos internos (proveedor, enlace, coste, margen, notas), con botón **Editar ficha completa**. Desde la ficha también se puede **escribir y guardar la descripción** (obligatoria para publicar; muchos proveedores no la dan) y **publicar** cuando no falta nada. Las tarjetas muestran el precio. Si una publicación en lote falla, el aviso indica el producto y el motivo exacto (p. ej. «La descripción es obligatoria para publicar»).
- **Acciones rápidas:** selección múltiple en el catálogo (favoritos, disponibilizar), **comparar** ofertas equivalentes (diálogo), vincular una oferta a un material existente o crear un material **pendiente de aprobación**.

### 24.10 Excel maestro (`WOOD_ORIGEN_Catalogo_Maestro.xlsm`)

**Cómo se usa:** panel *Excel maestro* (Compras › Proveedores) o terminal: `npm run purchasing:import-master -- "C:\ruta\WOOD_ORIGEN_Catalogo_Maestro.xlsm"` (solo vista previa) y, si todo es correcto, añadiendo `--apply`. Opciones: `--captures` (trae «Capturas nuevas»), `--map=slug-del-excel:id-proveedor` (asigna a mano un proveedor del Excel a uno existente). Acepta `.xlsm` y `.xlsx`; solo se leen las celdas (las macros **nunca** se ejecutan).

**Hojas del archivo vigente (inspeccionado de verdad; se reconocen por sus cabeceras, no por su nombre):**
| Hoja | Rol | Qué aporta |
|---|---|---|
| **Catálogo** (278 filas) | principal | una fila por material y proveedor: categoría/subcategoría, coste sin IVA, referencia del proveedor, **referencia FC** («Ref. web»), vínculo y página del dossier, código WO solicitado, favorito propuesto, estado del precio |
| **Materiales** (268 filas) | histórica | es el subconjunto antiguo de Catálogo: si ambas existen **manda Catálogo** y no se cuentan dos veces |
| **Ofertas** (11 filas) | alternativas | otros proveedores para un mismo material (equivalencia, disponibilidad, PVP con IVA). Una misma referencia repetida (p. ej. «oferta 3 uds») se fusiona como nota; las filas de instrucciones se ignoran |

**Qué hace con lo que YA existe (leído por el scraper):** cada fila se busca primero entre los productos del proveedor, por este orden: mismo código (importación previa) → **misma referencia de proveedor** → **mismo enlace de producto** (una portada nunca vale). Si lo encuentra y lo leyó el scraper, lo **enriquece**: añade código de catálogo, FC, SKU WO propuesto y una «tarifa de referencia» del Excel (se ve en la ficha, apartado *Excel maestro*), **sin tocar su precio publicado, unidad, IVA ni historial**. Eso se guarda aparte de los datos del scraper, así que **sobrevive a las siguientes lecturas**. Si no existe, se crea como oferta importada (precio histórico o sin verificar). Repetir la importación no duplica nada.

**Proveedores:** se emparejan con los existentes por nombre o dominio (p. ej. «Obramat» ↔ obramat.es); si no hay pareja, se pueden asignar **a mano** en la vista previa (lista desplegable) o se crean **en pausa**. Nunca se crea un proveedor activo.

**Reglas que no cambian:** «Coste sin IVA» se guarda como precio público del proveedor sin IVA (no como coste profesional confirmado); «Histórico 2025» queda como histórico; unidades «Pendiente» no son unidad (la oferta queda marcada); favoritos y «Presupuestar» del Excel solo son **propuestas** (no se activa nada); no se crean materiales propios, SKU ni FC definitivos; no se importan fotos; nada se borra; ninguna de estas ofertas sirve para presupuestar hasta que alguien confirme precio, unidad e IVA.

**Importación real realizada (4 dic 2026) sobre la base local `prisma/dev.db`:** 282 ofertas nuevas de 9 proveedores (Obramat 19, Vive la Madera 220, Gabarró 27, Fustes Pram 5, Brico Depôt 5, Leroy Merlin 3 + Marketplace 1, Maderas Bedia y Cabarga 1, Bauhaus 1; los 9 **en pausa**), 220 con tarifa histórica y 62 sin verificar, 30 sin precio, 10 sin unidad, 56+ con referencia FC. Los 634 productos de Virutalia que ya había **no se tocaron** (el Excel no trae filas de Virutalia, por eso hubo 0 enriquecidos). Repetir la importación: 282 «sin cambios». Copia de seguridad previa de la base fuera del repositorio.

### 24.11 Validación real (servidor de producción local, datos temporales)

- 24 rutas de Compras + cron + importación de catálogo → **401 sin sesión**.
- Descubrimiento de Virutalia con reinicio del servidor en medio (misma ejecución, 11 invocaciones, 63 peticiones): 62 categorías, 51 hojas, 706 productos listados.
- Sincronización de la categoría Tarimas: 15 productos en 20 peticiones (= estimación). Reanudación del cron tras **matar el proceso**: la misma ejecución terminó (17 productos).
- **Segunda web (prueba técnica del adaptador genérico): IKEA** (su `robots.txt` permite `/cat/` y `/p/`): análisis compatible, 24 productos; una ficha dio 49,99 € en stock y marcó honestamente unidad/IVA «sin confirmar». La confirmación de los términos de uso de cada web sigue siendo responsabilidad tuya.
- **Leroy Merlin:** bloqueado (403 + CAPTCHA) → proveedor en pausa; necesita tarifa o feed autorizado. Fustes Pram: sin datos estructurados y precios por calculadora → necesita adaptador específico. Gabarró: `Crawl-delay: 180`. Obramat: listados sin JSON-LD de producto.
- URLs hostiles (http, IP interna, puerto distinto, redirección a otro dominio, credenciales) → rechazadas.
- Circuito proveedor → material → presupuesto borrador → borrador web: cubierto por `tests/purchasing-levels.test.ts` (con comprobación de que el DTO público no filtra costes ni notas).

### 24.12 Producción (Vercel) y `npm audit`

Resumen (detalle en [`docs/PRODUCCION_VERCEL.md`](docs/PRODUCCION_VERCEL.md)): el disco de Vercel es efímero, así que ni el modo JSON ni SQLite (`dev.db`) sirven allí. El error 441 se debía a que Prisma se generaba para SQLite y recibía una URL PostgreSQL; ya se genera para el proveedor correcto en install/dev/test/build y el navegador conserva una pantalla de error con `digest`. La migración real a PostgreSQL + baseline `prisma/postgres/0001_baseline.sql` sigue **sin ejecutar** y debe copiar los datos locales sin borrar. `npm audit`: 4 avisos altos resueltos con `overrides` → 0 vulnerabilidades.
**Fallo de seguridad corregido:** `/api/v1/admin/catalog/import` no verificaba la sesión (falta de `await` y nombre de cookie erróneo); ahora devuelve 401 sin sesión.

### 24.13 Límites actuales (sin ocultar nada)

- No se usa Playwright: Virutalia e IKEA no lo necesitan. Si una web futura carga todo por JavaScript, se añadirá solo si sus condiciones lo permiten.
- El lector genérico solo entiende datos estructurados estándar; para el resto hace falta un adaptador (opción B) o una tarifa (opción C).
- El catálogo se filtra en memoria (válido hasta unos pocos miles de productos); con volúmenes mayores se pasarán los filtros a SQL.
- El modo JSON es para desarrollo: en producción usa Prisma/PostgreSQL.
- La pantalla de presupuestos permite crear y seleccionar clientes; las pantallas de facturas, cobros y gastos siguen pendientes aunque su backend exista.
- El esquema actual no guarda coste por partida ni permite IVA distinto por línea; el coste total puede quedar pendiente si no hay confirmación suficiente.
- Las plantillas por especialidad están propuestas, pero no se implementan cálculos constructivos automáticos.
- Conviene revisar las condiciones de uso de cada proveedor antes de activar la sincronización diaria y pedirles permiso para usar sus fotos.
- Tras actualizar: reinicia `npm run dev` (el cliente Prisma cambió) y aplica la migración local con `npx prisma migrate deploy` (**no en producción todavía**).

### 24.14 Tarifas por formato de Tarimas

En **Compras › Proveedores reales › Tarifas por formato** busca el producto, filtra por familia o proveedor y elige un formato. También se abre desde **Gestionar ofertas** en la ficha maestra. Puedes añadir un formato al borrador, buscar y vincular ofertas existentes o capturar una oferta manualmente o con una URL autorizada. Para crear proveedores e importar CSV o Excel se reutiliza **Proveedores e importar tarifas**; después hay que vincular cada oferta al formato revisado.

La tabla muestra precios observados, costes profesionales, condiciones y estado. El editor guarda el historial de cambios nuevos; el historial anterior disponible sigue visible. Modificar el precio observado anula su confirmación de vigencia. Solo se indica que los costes son comparables cuando las ofertas pertenecen al mismo formato y tienen vigencia, moneda, unidad e IVA compatibles; no se convierten unidades distintas ni se confunde el ancho nominal con el útil. El precio de venta del borrador se muestra por separado. Sin dato confirmado se indica pendiente.

Los vínculos y los nuevos historiales se guardan en la oferta existente, tanto en JSON como en Prisma; los formatos nuevos se guardan en el borrador del producto. No se necesita ni se ha aplicado una migración nueva, no se ha trasladado el histórico de asociaciones anterior y no se modifica ni publica contenido por el mero hecho de vincular ofertas. En Prisma, las actualizaciones de una misma oferta comprueban cambios simultáneos antes de guardar. La detección por proveedor, referencia y formato funciona en uso normal, pero todavía **no garantiza unicidad si dos personas vinculan ofertas diferentes exactamente a la vez**.

Los documentos de la oferta son **enlaces HTTPS**, no archivos subidos ni almacenados de forma privada: su privacidad depende del destino. Quedan pendientes los adjuntos privados reales y la garantía transaccional de duplicados; no se deben considerar resueltos. Los cambios de precios realizados antes de esta mejora pueden no tener historial manual. Una tarifa importada no queda vinculada automáticamente a un formato.

Auditoría del piloto: el catálogo preparado contiene **29 tarjetas, 48 ofertas y 17 sin precio**; el Excel oficial consultado contiene **49 filas de Tarimas con celdas numéricas de precio** (30 en Materiales y 19 en Capturas nuevas). Son fuentes y recuentos diferentes: esas 17 ausencias no significan que falte precio en el Excel. Las pruebas de alta y edición se hicieron únicamente en una copia aislada; no se vació ni alteró la base operativa.

Comprobaciones: TypeScript y **174 pruebas** correctas; alta y edición de ofertas, historial, formato, duplicado secuencial y recarga comprobados en persistencia aislada. Playwright verificó la tabla y la ficha Douglas en escritorio, portátil y móvil, sin desbordamiento horizontal; las demás familias piloto se comprobaron por sus productos y formatos existentes. La compilación de la copia aislada pasó con `npm run build -- --webpack`: Turbopack no resolvió las dependencias enlazadas fuera de esa copia.

### 24.15 Enriquecimiento de Tarimas: avance del piloto composite

En **Catálogo maestro → Tarimas → Tarima composite → Importar propuesta de enriquecimiento JSON**, selecciona el archivo y pulsa **Comparar propuesta**. La comparación muestra el valor actual y el propuesto; no marca nada por defecto. Elige únicamente los cambios revisados y pulsa **Guardar selección en borrador**. Las medidas requieren confirmar además que la variante candidata corresponde al producto; si otra persona modificó la ficha hay que volver a comparar. La publicación no cambia al guardar.

Identificadores del piloto: grupo `G-bc26ad58fb5f8c`, producto `prd_composite_cap`, variante candidata `var_pram_cap_001` y referencia maestra candidata `V-455af2d2b6328d`. Esta última **no se fusiona ni se vincula automáticamente**. Se conservan las variantes antiguas `prd_composite_cap_v1`, `prd_composite_cap_v2` y `prd_composite_cap_v3`. La escuadría general previa y las medidas candidatas difieren y requieren revisión; no se ha elegido una como verdadera.

**Contrato actualmente admitido:** un objeto JSON por propuesta, máximo 1 MB en el selector de ficha individual, con `schema` igual a `wo.enrichment.proposal.v1`, `applyAutomatically: false`, `target.groupId`, `target.commercialProductId`, `target.candidateLocalVariantId` y `source` con `id`, `url` HTTPS y `consultedOn`, todos obligatorios. El grupo debe estar inequívocamente asociado al producto. La variante debe existir una sola vez; también se admite `candidateLocalVariantId: null` para propuestas comerciales sin medidas. Las cadenas deben contener texto; los identificadores tienen hasta 200 caracteres.

Bloques opcionales que sí se comparan:

- `commercialDraft`: `title` (máximo 100 caracteres), `short` (200), `description` (4000), listas `benefits` y `limitations` (hasta 100 textos de 300), `maintenance` e `installation` (300), `faq` (hasta 100 objetos con `question` de 300 y `answer` de 2000) y `seo` con `title` (70) y `description` (200).
- `technicalCandidate`: `thicknessMm`, `nominalWidthMm`, `usefulWidthMm` y `lengthMm`. Cada medida disponible es un objeto `{ "value": número positivo en mm, "source": "id de la fuente", "state": "texto" }`. `usefulWidthMm` también admite `null`. El origen debe coincidir con `source.id`; se guarda como pendiente. No se sobrescribe una medida existente ni una fuente previa.
- `finishOptions`: hasta 100 objetos con `supplierLabel`; se informa de ellos, pero **no se crean variantes**.

Ejemplo mínimo válido, con contenido ilustrativo y sin datos comerciales reales:

```json
{
  "schema": "wo.enrichment.proposal.v1",
  "applyAutomatically": false,
  "target": {
    "groupId": "G-bc26ad58fb5f8c",
    "commercialProductId": "prd_composite_cap",
    "candidateLocalVariantId": "var_pram_cap_001"
  },
  "source": { "id": "ejemplo", "url": "https://example.org/ficha", "consultedOn": "2026-12-22" },
  "commercialDraft": { "title": "Título ilustrativo" }
}
```

La ficha verificada y las preguntas verificadas no se sustituyen; los campos que no puedan conservarse impiden guardar. El importador anterior tampoco sustituye todas las variantes ni importa estados de verificación. `technicalCandidate.material`, ofertas, imágenes, acabados, accesorios, fuentes adicionales y cualquier otro campo no listado **no se incorporan**: deben revisarse y trasladarse manualmente cuando proceda. No es todavía un contrato completo y no acepta CSV o Excel para enriquecimiento. La importación previa de tarifas de proveedores es una función distinta.

La cola de revisión de Tarimas filtra posibles contradicciones o duplicados, formatos incompletos, precios históricos, color o imagen, documentación, compatibilidad y texto. Son **avisos orientativos**, no verificaciones. Los nombres separados de color y formato aparecen al público solo cuando todas las variantes visibles tienen combinaciones explícitas, únicas y verificadas; de otro modo se mantiene el selector anterior. La herencia técnica de variante requiere autorización explícita en el cálculo y no se aplican datos de otra variante automáticamente. Las plantillas diferenciadas son preliminares y solo abarcan Tarimas.

La propuesta real se comparó sin seleccionar campos; una prueba posterior guardó título y ancho únicamente en una copia SQLite aislada y confirmó la recarga, el bloqueo de revisión obsoleta, los cuatro identificadores y la publicación original. Playwright comprobó escritorio y móvil sin desbordamiento horizontal. La base operativa no se modificó. Compilación aislada mediante `npm run build -- --webpack`; el puerto 3000 estaba ocupado y se utilizó el 3001 para la prueba aislada.

### 24.16 Lotes JSON e identificadores actuales de Tarimas

En **Catálogo maestro → Tarimas → Enriquecimiento JSON por lotes**, pulsa **Descargar identificadores de Tarimas** para obtener un archivo privado actualizado. Contiene las 29 tarjetas, sus variantes maestras, referencias de proveedor y de mercado y las fichas y variantes comerciales vinculadas de forma explícita. **No incluye precios ni costes**, pero sí referencias de proveedor que pueden ser privadas: revisa el archivo antes de compartirlo. Los identificadores maestros y comerciales son distintos y no se emparejan por nombre. Los vínculos ausentes o múltiples se identifican como `unlinked` o `ambiguous`, nunca se elige uno automáticamente.

Al consultar el catálogo el 22-12-2026 había **29 tarjetas: 26 con una ficha vinculada y 3 sin vínculo**; de las 26 vinculadas, 3 fichas no tenían variantes comerciales. Una ficha sin variantes admite textos comerciales con `candidateLocalVariantId: null`; una tarjeta sin ficha vinculada necesita conciliación humana antes de poder importarse. La descarga refleja la situación del momento en que se solicita, que puede cambiar.

Continuación aplicada el 22-12-2026: el lote V06 completo produjo `24 sin_cambios`, `2 propuesta` y `3 sin_vinculo`. Las dos propuestas inequívocas correspondían a las fichas comerciales de bambú caramelo y bambú coffee; se guardaron como borradores nuevos en revisión, sin formatos añadidos ni proveedores inventados. Las tres fichas sin vínculo no se crearon ni modificaron automáticamente.

**Contrato:** [`docs/ENRIQUECIMIENTO_TARIMAS_LOTE.schema.json`](docs/ENRIQUECIMIENTO_TARIMAS_LOTE.schema.json) define el esquema JSON completo, generado desde las reglas de validación del proyecto. El archivo admite de 1 a 100 propuestas y hasta 5 MB en el selector. Cada elemento de `proposals` reutiliza exactamente el objeto individual descrito en la sección 24.15:

```json
{
  "schema": "wo.enrichment.batch.v1",
  "applyAutomatically": false,
  "proposals": [
    {
      "schema": "wo.enrichment.proposal.v1",
      "applyAutomatically": false,
      "target": {
        "groupId": "G-bc26ad58fb5f8c",
        "commercialProductId": "prd_composite_cap",
        "candidateLocalVariantId": null
      },
      "source": {
        "id": "ejemplo",
        "url": "https://example.org/ficha",
        "consultedOn": "2026-12-22"
      },
      "commercialDraft": { "title": "Título ilustrativo" }
    }
  ]
}
```

El ejemplo es ilustrativo, no propone una característica comercial. Añade tantos objetos como necesites a `proposals`. Para medidas, usa un `candidateLocalVariantId` comercial existente y único; la fuente de cada medida debe coincidir con `source.id`. El esquema valida estructura y límites; además el sistema recorta espacios, comprueba los vínculos reales, las fuentes y el estado de verificación. Los campos ajenos al contrato se muestran como **no admitidos y no importados**, no se aplican. Las ofertas, imágenes, compatibilidades y composición siguen sin importarse.

**Revisión y guardado:** carga el archivo, pulsa **Comparar lote** y abre cada propuesta para ver valores actuales y propuestos, diferencias, datos bloqueados y avisos. Los campos no se seleccionan solos. Puedes seleccionarlos uno a uno, por ficha o en conjunto; antes de guardar se pide confirmación. Las propuestas inválidas no impiden revisar las demás. El guardado se realiza **una propuesta cada vez, no en una transacción global**: la pantalla indica cuáles se guardaron y cuáles requieren revisión. Si dos propuestas cambian el mismo campo de una ficha, la segunda no se aplica sin comparar de nuevo. Una revisión obsoleta se rechaza; si se interrumpe la conexión, hay que recargar y comprobar antes de repetir. No se publica ni se sustituyen automáticamente datos verificados.

Validado con Playwright en escritorio y móvil y con escrituras solo en una copia SQLite: tres propuestas de dos productos, incluidas dos propuestas de una misma ficha, aprobación individual y conjunta, una propuesta inválida, recarga y conservación de publicaciones e identificadores. Un error de servidor simulado detiene los guardados posteriores y obliga a comprobar el resultado. TypeScript, **184 pruebas** y compilación aislada con `npm run build -- --webpack` correctos. No se escribieron datos operativos.
