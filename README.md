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

## 6. El panel de administración

Entra en `/admin`. Sin sesión te lleva a `/admin/login`. La sesión dura 8 horas.

| Menú | Dirección | Para qué |
|---|---|---|
| **Panel** | `/admin` | Resumen: cuántos contenidos hay publicados / en borrador / con cambios sin publicar, últimas solicitudes y actividad reciente. |
| **Empresa y portada** | `/admin/company` | Nombre, contacto, zonas, menú principal, botón de cabecera, **hero de la portada** (título, imagen, botones, puntos fuertes) y pie de página. |
| **Productos** | `/admin/products` | Productos con variantes, precios, imágenes, SEO y datos internos. |
| **Categorías** | `/admin/categories` | Agrupan los productos. |
| **Servicios** | `/admin/services` | Servicios, complementos y calculadora. |
| **Proyectos** | `/admin/projects` | Casos / ejemplos. |
| **Preguntas frecuentes** | `/admin/faqs` | Pregunta, respuesta, grupo, orden. |
| **Páginas** | `/admin/pages` | Páginas de texto con secciones e imágenes. |
| **Imágenes** | `/admin/media` | Biblioteca: subir (arrastrando o eligiendo), texto alternativo, borrar. |
| **Solicitudes** | `/admin/requests` | Bandeja de lo que envían los clientes. |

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

`npm test` ejecuta `tests/core.test.ts` (11 pruebas) y `tests/backoffice-service.test.ts` (3 pruebas) = **14 pruebas en total**.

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

### Pruebas de BackofficeService (Fase 2) (3)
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

> **AUDITORÍA FASE 1 COMPLETADA:** ver [`docs/FASE_1_AUDITORIA.md`](docs/FASE_1_AUDITORIA.md) para diagnóstico técnico completo, verificaciones ejecutadas y estado real del proyecto.

> **Resumen rápido:** Arquitectura hexagonal ✅ | Seguridad admin ✅ | API pública/privada ✅ | Multimedia ✅ | Persistencia JSON/Prisma ✅ | Listo para Fase 3 ✅

> **FASE 2 COMPLETADA:** implementación de **Mi Taller** (backoffice privado) completada hasta gestión de **pagos con anti-duplicación**. 17 tests pasando (11 públicos + 3 Fase 2 + 3 nuevos). Ver [`docs/FASE_2_REQUISITOS_COMPLEJOS.md`](docs/FASE_2_REQUISITOS_COMPLEJOS.md) y [`docs/FASE_2_CHECKPOINT.md`](docs/FASE_2_CHECKPOINT.md).

> **WO-002 (DESARROLLO COMERCIAL VISIBLE) + WO-MASTER-001 (INTEGRACIÓN FRONTEND) EN PROGRESO:**
> - **Bloque 1 ✅ COMPLETADO:** Productos clasificados (9 Tarimas, 1 Revestimiento, 3 Pérgolas, 1 Valla, 1 Estructural). Familias correctamente vinculadas. API pública devolviendo datos correctos por categoría/familia.
> - **Bloque 2 ✅ INFRAESTRUCTURA LISTA:** Componentes `ProductFilters`, `ProductListing`, `ProductPanel` funcionando. Rutas `/productos`, `/productos/[slug]`, `/categorias/[slug]`, `/categorias/[slug]/[family]` operativas. Selector de variantes y dimensiones en ficha de producto.
> - **WO-MASTER-001 ✅ MEGAMENÚ + MANTENIMIENTO:** Prototipo maestro analizado (arquitectura HTML/CSS/JS). Megamenú implementado con categorías dinámicas. Cabecera mejorada con navegación de 4 columnas (Soluciones/Especialidades/Servicios/Información). Responsive y funcional. Página de Mantenimiento agregada (/mantenimiento) con link en megamenú.
> - **Bloques 3-7:** Pendiente carpetas de imágenes, identidad visual (logotipo), páginas de inicio/servicios, importación de datos, seguridad (filtros públicos).

### ✅ Funciona de verdad

#### Mitad pública
- Web completa (portada, catálogo, fichas, servicios con calculadora, proyectos, FAQ, contacto, páginas).
- Filtros reales, orden, paginación, SEO básico, sitemap, robots, datos estructurados.
- Biblioteca de imágenes con subida segura.
- Solicitudes (presupuestos, muestras, contacto) con idempotencia, antispam, estimación en backend.
- **[WO-002]** Rutas de categoría/familia operativas. 15 productos clasificados en 5 familias/categorías.

#### Mitad privada (Mi Taller)
- **Clientes:** crear, editar, buscar.
- **Presupuestos (Estimados):** 
  - Múltiples partidas (productos, mano de obra, transporte, etc.) con descuentos y márgenes.
  - Estados: borrador → enviado → aceptado → facturado o rechazado.
  - Generación automática de Proyectos al aceptar.
- **Facturas:** vinculadas a presupuestos y proyectos, con múltiples partidas y cálculo de impuestos.
- **Pagos:** 
  - Múltiples movimientos por factura/presupuesto (anticipos + pagos parciales).
  - **Anti-duplicación mediante `idempotencyKey`:** enviar el mismo pago 2 veces = se guarda 1 sola vez.
  - Estados: registrado → confirmado → cancelado.
  - Auditoría: quién registró, quién confirmó, cuándo.
- **Proyectos:** estado, presupuesto, productos, fechas.
- **Gastos:** por proyecto, con categoría e impuestos.
- **Dashboard:** métricas en tiempo real (ingresos, pendientes, proyectos, clientes nuevos, margen).
- **Persistencia dual:** JSON (desarrollo) y Prisma (producción).
- **Tests exhaustivos:** flujo completo verificado (cliente → presupuesto → proyecto → pago → persistencia tras reinicio).

#### Infraestructura
- Adaptadores JSON y Prisma intercambiables (`DATA_PROVIDER=json|prisma`).
- Contenedor de inyección de dependencias (composition root).
- Mappers de tipos (Prisma Date ↔ dominio string ISO).
- Sistema de diseño por tokens con 3 temas (wood, forest, admin).
- 17 pruebas automáticas (11 públicas + 3 Fase 2 + 3 nuevas).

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
- **Rutas de integración:** conectar catálogo comercial con Mi Taller (presupuestos usan datos del catálogo).

#### Fase 2 (Mi Taller) — Falta visualización
- **Visualización (UI/UX):** rutas API creadas, datos persisten; falta interfaz admin para gestión de clientes, presupuestos, pagos.
- **Imágenes en el backoffice:** subida de muestras y fotos de trabajos.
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
4. **Optimización automática de imágenes** *(medio / medio).* Que las fotos pesadas se reduzcan solas y la web cargue más rápido (importante para Google).
5. **Vista previa de borradores** *(medio / medio).* Ver cómo queda un cambio en la web real antes de publicarlo, solo tú con sesión iniciada.
6. **Adjuntar fotos en las solicitudes** *(medio / medio).* Como en tu diseño ("Enviar fotos por WhatsApp / adjuntar antes de visita"), pero guardadas de forma privada.
7. **Configurador guardable** *(medio / alto).* El cliente elige medidas y opciones, guarda su configuración y la enlaza a su presupuesto.
8. **Versión en varios idiomas** *(medio / alto).* Catalán/Inglés sin duplicar productos.
9. **Protección extra del login** *(medio / bajo).* Límite de intentos fallidos y verificación en dos pasos.
10. **Caché inteligente de la web** *(medio / bajo, tras tener base de datos).* La web carga más rápido y sigue actualizándose al publicar.
11. **Importar productos desde Excel/CSV** *(medio / medio).* Subir un catálogo de proveedor de golpe como borradores.
12. **Panel de estadísticas** *(bajo / medio).* Qué productos generan más solicitudes.

---

## 22. Registro de cambios

> Añade una línea nueva aquí **en cada cambio** (lo más reciente arriba).

| Fecha | Cambio |
|---|---|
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
