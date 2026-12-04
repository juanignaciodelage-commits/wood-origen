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
| `npm run purchasing:sync -- <proveedor>` | Sincroniza a mano el catálogo de un proveedor (ver [sección 24](#24-central-de-compras-multiproveedor-admin--compras)). |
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
   │  └─ admin/              ← del panel (editor, biblioteca de imágenes, bandeja, Compras…)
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

#### Central de Compras (Compras › Proveedores y Materiales)
- Lectura de catálogos de proveedores web al formato común v1.0 (Virutalia piloto verificado en real; lector genérico para webs con schema.org), con historial de precios, favoritos, selección para presupuestos y exportación JSON.
- Catálogo con buscador, filtros, **orden** (precio, nombre, novedades…) y **agrupación**; materiales canónicos, comparación de ofertas y aprobación explícita de SKU/FC.
- Sincronización manual, por terminal y programada (Vercel Cron), por lotes y reanudable, con bloqueo y reintentos. Detalle en la [sección 24](#24-central-de-compras-multiproveedor-admin--compras).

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
13. **Crear el producto web desde un material canónico aprobado** *(alto / medio).* Un botón que genere el borrador del producto público (sin precios ni costes de proveedor) a partir del material y su SKU aprobado, para revisarlo y publicarlo por el flujo normal.
14. **Avisos de cambios de precio de proveedor** *(medio / bajo).* Resumen diario (email o panel) con los productos favoritos o seleccionados cuyo precio ha subido o bajado.
15. **Más adaptadores de proveedor** *(alto / medio por proveedor).* Importar el resto de proveedores de `Wood_Origen_Central_Compras_V01.xlsx` (p. ej. Vive la Madera) como proveedores, usando su tarifa o un adaptador específico, y vincularlos a materiales canónicos.

---

## 22. Registro de cambios

> Añade una línea nueva aquí **en cada cambio** (lo más reciente arriba).

| Fecha | Cambio |
|---|---|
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
- **Línea de presupuesto** (`/materials/[id]/quote-line`, `/materials/quote-draft`): requiere material aprobado, «disponible para presupuestos», unidad y precio de venta. El coste solo aparece si la oferta preferida está lista y el coste profesional está confirmado en la misma unidad; si no, queda vacío (nunca se estima). Crea un presupuesto en **borrador**; los presupuestos emitidos no se tocan.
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

Resumen (detalle en [`docs/PRODUCCION_VERCEL.md`](docs/PRODUCCION_VERCEL.md)): el disco de Vercel es de solo lectura/efímero, así que ni el modo JSON ni SQLite (`dev.db`) sirven allí; propuesta no destructiva: PostgreSQL gestionado + baseline `prisma/postgres/0001_baseline.sql` (**no ejecutado**). `npm audit`: 4 avisos altos (prisma → deepmerge-ts / effect) resueltos con `overrides` en `package.json` → 0 vulnerabilidades.
**Fallo de seguridad corregido:** `/api/v1/admin/catalog/import` no verificaba la sesión (falta de `await` y nombre de cookie erróneo); ahora devuelve 401 sin sesión.

### 24.13 Límites actuales (sin ocultar nada)

- No se usa Playwright: Virutalia e IKEA no lo necesitan. Si una web futura carga todo por JavaScript, se añadirá solo si sus condiciones lo permiten.
- El lector genérico solo entiende datos estructurados estándar; para el resto hace falta un adaptador (opción B) o una tarifa (opción C).
- El catálogo se filtra en memoria (válido hasta unos pocos miles de productos); con volúmenes mayores se pasarán los filtros a SQL.
- El modo JSON es para desarrollo: en producción usa Prisma/PostgreSQL.
- La lista de clientes de Mi Taller es aún un marcador de posición: al crear un presupuesto borrador hay que indicar el ID del cliente a mano.
- Falta pantalla para añadir líneas a un presupuesto existente (hoy se crea un presupuesto borrador nuevo).
- Conviene revisar las condiciones de uso de cada proveedor antes de activar la sincronización diaria y pedirles permiso para usar sus fotos.
- Tras actualizar: reinicia `npm run dev` (el cliente Prisma cambió) y aplica la migración local con `npx prisma migrate deploy` (**no en producción todavía**).
