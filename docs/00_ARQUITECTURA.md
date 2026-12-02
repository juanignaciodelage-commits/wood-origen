# 🏗️ Arquitectura de WOOD ORIGEN

## Resumen Ejecutivo

**WOOD ORIGEN** es una **plataforma empresarial integrada** (una app, una BD, dos entornos) para la gestión integral de madera: diseño, suministro, instalación y mantenimiento.

### Dos Entornos, Un Corazón

```
┌─────────────────────────────────────────┐
│   ENTORNO PÚBLICO (Web Comercial)       │
│  Vitrina, catálogo, solicitudes         │
│  → cliente ve SOLO datos públicos       │
└─────────────────────────────────────────┘
            ↑                    ↑
            └────┬───────────┬───┘
                 │           │
           [Proyección Pública]
        (public-catalog.ts)
        Nunca expone:
        - costPrice, supplier
        - cliente, presupuesto, trabajo
        - margen, rentabilidad
        - datos privados (internal.*)
                 │           │
            ┌────┴───────────┴───┐
            ↓                     ↓
┌──────────────────────────────────────────────┐
│   BASE DE DATOS ÚNICA (PostgreSQL)           │
│  - Materiales, referencias, clientes         │
│  - Presupuestos, trabajos, compras           │
│  - Proyectos publicables                     │
│  - Categorías, servicios, páginas            │
└──────────────────────────────────────────────┘
            ↑                     ↑
            │                     │
      [Acceso Completo]    [Acceso Completo]
            │                     │
        ┌───┴─────────────────┬───┴───┐
        ↓                     ↓       ↓
┌────────────────────────────────────────────┐
│   ENTORNO PRIVADO (Gestión Empresarial)    │
│  ┌──────────────┐    ┌────────────────┐   │
│  │ CMS Web      │    │ Mi Taller      │   │
│  ├──────────────┤    ├────────────────┤   │
│  │ Empresa      │    │ Clientes       │   │
│  │ Productos    │    │ Presupuestos   │   │
│  │ Categorías   │    │ Trabajos       │   │
│  │ Servicios    │    │ Calendario     │   │
│  │ Proyectos    │    │ Materiales     │   │
│  │ Páginas      │    │ Proveedores    │   │
│  │ Imágenes     │    │ Compras        │   │
│  │ Solicitudes  │    │ Contabilidad   │   │
│  │              │    │ Rentabilidad   │   │
│  └──────────────┘    └────────────────┘   │
│        ↓                     ↓             │
│   (Solo publicador)   (Equipo interno)    │
└────────────────────────────────────────────┘
```

### Arquitectura Actual (Fase 1) ✅

1. **Web comercial pública** (vitrina, catálogo, solicitudes)
2. **CMS de administración** (edición de contenidos, revisión, publicación)
3. **Backend API** (gestión de datos, reglas de negocio, privacidad)
4. **Sistema de componentes reutilizables** (UI system con tokens)
5. **Base de datos PostgreSQL en Vercel** (Prisma dual: SQLite dev, PG prod)

### Próximas Integraciones (Fases 2-6)

- **Mi Taller** (Sistema de gestión operativa: clientes, presupuestos, trabajos, contabilidad)
- **Importador Excel** (Importar materiales, referencias, presupuestos)
- **Configuradores paramétricos 3D** (Personalización interactiva)
- **Integración CADwork** (Exportación técnica .dwg)
- **Multi-idioma, IA, webhooks bidireccionales**

---

## 1. Capas Hexagonales (Clean Architecture)

```
┌─────────────────────────────────────────────────────────────┐
│                     PRESENTACIÓN (Next.js)                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Web pública (site)  │  Panel Admin (admin)             │ │
│  │  /(routes)           │  /admin/(panel) + login          │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    API v1 (Next.js routes)                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  /api/v1/public/*   │  /api/v1/admin/*                 │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                 APLICACIÓN (Use Cases / Servicios)           │
│  • ContentAdminService      • PublicContentService           │
│  • MediaAdminService        • SubmitRequestService           │
│  • RequestsAdminService     • EstimatorService               │
│  └─────────────────────────────────────────────────────────│
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    PUERTOS (Interfaces)                      │
│  • ContentRepository        • MediaRepository                │
│  • RequestRepository        • AuditLog                       │
│  • MediaStorage             • Security                       │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                 DOMINIO (Entidades, Reglas)                 │
│  • ContentRecord (versioning)  • ProductData                │
│  • RequestRecord               • ServiceData                 │
│  • MediaAsset                  • CategoryData                │
│  • Validaciones Zod            • CollectionDefinition        │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              INFRAESTRUCTURA (Adaptadores)                   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Persistencia:              Almacenamiento:         │   │
│  │  • JsonRepositories         • LocalMediaStorage     │   │
│  │  • PrismaRepositories       • (S3 en producción)    │   │
│  │                                                      │   │
│  │  Seguridad:         Container (inyección):         │   │
│  │  • Auth handlers    • container.ts (singleton)     │   │
│  │  • Sessions         • Inicializa todos los puertos │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│          PERSISTENCIA (Base de datos, Caché)                 │
│  • SQLite (desarrollo)         • PostgreSQL (producción)    │
│  • JSON files (opcional)       • Redis (sesiones futuras)   │
└─────────────────────────────────────────────────────────────┘
```

**Principio clave:** El dominio y la aplicación **NO conocen** Next.js, Prisma ni detalles de infraestructura. Todo acceso externo pasa por **puertos** (interfaces) conectados en `container.ts`.

---

## 2. Mapeo de Carpetas

```
src/
├── app/                          # Next.js App Router
│   ├── (site)/                   # Rutas públicas (cliente ve /)
│   │   ├── page.tsx              # Portada
│   │   ├── productos/            # Catálogo de productos
│   │   ├── servicios/            # Servicios + estimador
│   │   ├── categorias/           # Filtrado por categoría
│   │   ├── proyectos/            # Galería de proyectos
│   │   ├── preguntas-frecuentes/ # FAQ
│   │   ├── contacto/             # Formulario de contacto
│   │   ├── p/[slug]/             # Páginas editoriales
│   │   └── layout.tsx            # Wrapper (SiteChrome)
│   │
│   ├── admin/                    # Rutas de administración (/admin)
│   │   ├── login/                # Autenticación
│   │   └── (panel)/              # Rutas protegidas
│   │       ├── company/          # Datos de empresa
│   │       ├── [collection]/     # Listado dinámico (productos, servicios, etc)
│   │       ├── [collection]/[id] # Editor de contenido
│   │       ├── media/            # Biblioteca de imágenes
│   │       └── requests/         # Bandeja de solicitudes
│   │
│   ├── api/v1/                   # API backend
│   │   ├── public/               # Endpoints para la web pública
│   │   │   ├── products/         # GET productos, GET /[id]
│   │   │   ├── categories/       # GET categorías filtradas
│   │   │   ├── services/         # GET servicios + estimador
│   │   │   ├── projects/         # GET proyectos (galería)
│   │   │   ├── faqs/             # GET FAQ
│   │   │   ├── company/          # GET datos de empresa
│   │   │   ├── configurations/   # POST guardar configuración (futuro)
│   │   │   └── contact-requests/ # POST contactos, presupuestos, muestras
│   │   │
│   │   └── admin/                # Endpoints para el panel
│   │       ├── content/          # CRUD de contenidos
│   │       ├── media/            # CRUD de imágenes
│   │       ├── requests/         # GET/PATCH solicitudes
│   │       └── session/          # GET usuario logueado
│   │
│   ├── layout.tsx                # Wrapper global
│   ├── not-found.tsx             # Error 404
│   ├── robots.ts                 # robots.txt dinámico
│   └── sitemap.ts                # sitemap.xml dinámico
│
├── ui/                           # Sistema de diseño (reutilizable, sin lógica)
│   ├── primitives/               # Componentes atómicos
│   │   ├── Button.tsx            # Botones
│   │   ├── Card.tsx              # Tarjetas (notación de punto: Card.Body)
│   │   ├── Field.tsx             # Inputs, textareas
│   │   ├── Typography.tsx        # Títulos, párrafos
│   │   ├── Badge.tsx             # Etiquetas
│   │   ├── Notice.tsx            # Alertas
│   │   ├── Media.tsx             # Imágenes optimizadas
│   │   ├── Layout.tsx            # Grid, flex wrappers
│   │   └── Icon.tsx              # Iconografía
│   │
│   ├── composed/                 # Componentes compuestos (composiciones de primitivos)
│   │   ├── Hero.tsx              # Sección con imagen grande + CTA
│   │   ├── Section.tsx           # Contenedor estándar con padding
│   │   ├── Gallery.tsx           # Galería de imágenes
│   │   ├── Accordion.tsx         # Acordeones FAQ
│   │   ├── Breadcrumbs.tsx       # Migas de pan
│   │   ├── Table.tsx             # Tablas con scroll
│   │   └── Form.tsx              # (futuro) Formularios compuestos
│   │
│   └── theme/                    # Sistema de tokens (variables CSS)
│       ├── tokens.ts             # Definición de tokens (colores, tipografía, etc)
│       ├── base.css              # Reset + propiedades CSS base
│       ├── primitives.css        # Estilos de componentes primitivos
│       ├── components.css        # Estilos de componentes compuestos
│       ├── semantic.css          # Colores/tipografía por contexto
│       └── themes.css            # Temas (wood, forest, admin)
│
├── features/                     # Lógica de negocio visual (integra UI + dominio)
│   │
│   ├── site/                     # Lógica de la web pública
│   │   ├── SiteChrome.tsx        # Wrapper: header, footer, breadcrumbs
│   │   ├── ProductListing.tsx    # Listado con filtros
│   │   ├── ProductPanel.tsx      # Ficha de producto (detalles + variants)
│   │   ├── ServicePanel.tsx      # Ficha de servicio + estimador
│   │   ├── MediaGallery.tsx      # Galería (client component para modal)
│   │   ├── RequestForm.tsx       # Formulario unificado (contacto, presupuesto, muestra)
│   │   ├── PriceTag.tsx          # Renderizado de precios
│   │   ├── JsonLd.tsx            # Datos estructurados (SEO)
│   │   └── cards.tsx             # Tarjetas prediseñadas
│   │
│   └── admin/                    # Lógica del panel de administración
│       ├── AdminShell.tsx        # Wrapper: navegación, sesión
│       ├── RecordEditor.tsx      # Editor genérico (versioning, publicación)
│       ├── FieldList.tsx         # Tabla de registros
│       ├── MediaLibrary.tsx      # Gestor de imágenes
│       ├── MediaPicker.tsx       # Modal para seleccionar imágenes
│       ├── RequestsInbox.tsx     # Bandeja de solicitudes
│       ├── LoginForm.tsx         # Formulario de login
│       ├── LogoutButton.tsx      # Botón de logout
│       ├── field-config.ts       # Metadatos de cada colección (campos a editar)
│       ├── server.ts             # Acciones de servidor (publicar, guardar, etc)
│       └── utils.ts              # Helpers
│
└── core/                         # Lógica de negocio pura (sin dependencias de UI/Next)
    │
    ├── domain/                   # Entidades y reglas de negocio
    │   ├── content/
    │   │   ├── collections.ts    # Definición de cada colección (productos, servicios, etc)
    │   │   │                     # + esquemas Zod + relaciones + reglas de publicación
    │   │   └── entities.ts       # Tipos Zod: ProductData, ServiceData, etc
    │   ├── requests.ts           # RequestRecord, tipos de solicitud
    │   ├── media.ts              # MediaAsset
    │   ├── shared/
    │   │   ├── errors.ts         # AppError, códigos de error
    │   │   ├── price.ts          # Dinero, cálculo de precios
    │   │   └── seo.ts            # SEO, metadatos
    │   │
    ├── application/              # Casos de uso (no conocen Prisma/Next)
    │   ├── ports/                # Interfaces (abstracciones)
    │   │   └── index.ts          # ContentRepository, MediaRepository, etc
    │   ├── public/               # Lógica para la web pública
    │   │   ├── public-catalog.ts # Catálogo filtrado (never expose internal.*)
    │   │   ├── public-content-service.ts
    │   │   └── dto.ts            # Data Transfer Objects (web → api)
    │   ├── admin/                # Lógica para el panel
    │   │   ├── content-admin-service.ts
    │   │   ├── media-admin-service.ts
    │   │   └── requests-admin-service.ts
    │   └── requests/             # Lógica de solicitudes
    │       └── submit-request-service.ts
    │
    └── infrastructure/           # Adaptadores (Prisma, JSON, almacenamiento, etc)
        ├── container.ts          # Inyección de dependencias (singleton)
        ├── persistence/
        │   ├── json-repositories.ts    # Adaptador JSON
        │   └── json-file.ts            # Acceso a archivos
        ├── prisma/
        │   ├── client.ts               # Configuración PrismaClient
        │   └── prisma-repositories.ts  # Adaptador Prisma
        ├── storage/
        │   └── local-media-storage.ts  # Almacenamiento local (S3 en prod)
        ├── security/
        │   └── security.ts             # Validación de sesión, tokens
        ├── next/
        │   └── cache-invalidator.ts    # Invalidación de caché
        └── mock/
            └── seed.ts                 # Datos de ejemplo
```

**Principio:** Cada capa solo depende de las capas inferiores. UI no ve dominio directamente, solo a través de application.

---

## 3. Modelos de Datos Principales

### ContentRecord (Versioning)

```typescript
interface ContentRecord<T> {
  id: string;                      // ej: "prd-001"
  collection: CollectionKey;       // ej: "products"
  status: "draft" | "published" | "archived";
  
  // Borrador (lo que edita el admin)
  draft: T;                        // ProductData, ServiceData, etc
  revision: number;               // Se incrementa en cada cambio de borrador
  
  // Publicado (snapshot inmutable del borrador en el momento de publicación)
  published: T | null;            // null si nunca se publicó
  publishedRevision: number | null;
  publishedVersion: number;       // Contador de publicaciones
  publishedAt: string | null;     // Fecha ISO
  
  // Auditoría
  slugHistory: string[];          // Slugs anteriores (para redireccionamientos 301)
  createdAt: string;              // ISO
  updatedAt: string;              // ISO
}
```

**Regla clave:** `draft` y `published` son **independientes**. Editar un borrador nunca altera el contenido publicado. Control de ediciones simultáneas con `revision` (optimistic locking).

### Colecciones Editoriales Implementadas

| Colección | Uso | Único | Slug | Variantes |
|-----------|-----|-------|------|-----------|
| `categories` | Taxonomía de productos | No | Sí | No |
| `products` | Artículos con variantes (medidas, acabados) | No | Sí | Sí |
| `services` | Servicios de instalación, diseño, etc. + estimador paramétrico | No | Sí | No |
| `projects` | Galería de trabajos realizados | No | Sí | No |
| `faqs` | Preguntas frecuentes | No | No | No |
| `pages` | Contenido editorial (nosotros, política, etc) | No | Sí | No |
| `company` | Datos de empresa, portada, SEO global | **Sí** | No | No |

---

## 4. Flujos de Datos

### Flujo 1: Cliente Publica un Producto

```
Admin edita borrador → Validar → Guardar borrador
                                  (revision++)
                                  → Pulsa "Publicar"
                                  → Validar reglas (imagenes, slug único, etc)
                                  → Crear snapshot de published
                                  → Invalidar caché
                                  → Auditoria
                                  → Respuesta al admin
                                  
Cliente ve producto en web ← Caché HTTP ← API /api/v1/public/products/[slug]
                                           ← Consulta published (nunca draft)
                                           ← Incluye solo imagen pública + datos públicos
                                           ← Never exposé costes, notas internas, etc
```

### Flujo 2: Cliente Envía Solicitud (Presupuesto, Muestra, Contacto)

```
Cliente rellena formulario en web
            ↓
POST /api/v1/public/contact-requests
            ↓
SubmitRequestService valida:
  • Idempotencia (key único = usuario + producto + tipo + timestamp)
  • Antispam (5 max cada 10 min)
  • Honeypot (campo trampa vacío)
  • Validar Zod
            ↓
Generar RequestRecord (id, sequence, reference)
            ↓
Guardar en DB
            ↓
Respuesta JSON al cliente (confirmación)
            ↓
Admin ve en /admin/requests → bandeja de entrada
Admin responde (email, whatsapp, etc) → marca como "respondida"
Auditoria registra: quién, qué, cuándo
```

### Flujo 3: Importar Productos desde Excel (Futuro)

```
Admin sube archivo .xlsx
            ↓
Backend parsea: nombre, slug, categoryId, precio, stock, etc
            ↓
Para cada fila:
  • Generar ID (prd-XXXX)
  • Crear borrador (status=draft)
  • Guardar sin publicar
            ↓
Admin revisa en lista → "Fila 5 con errores (slug duplicado)"
Admin corrige en UI → Publicar algunas filas manualmente
            ↓
Validar integridad (relaciones, imágenes)
Registrar en auditoría
```

---

## 5. Seguridad y Privacidad

### Capas de Control

| Capa | Qué protege |
|------|-------------|
| **Autenticación (Sessions)** | Solo admin autenticado accede a /admin |
| **Autorización (Roles)** | (Futuro) Editores vs. Publicadores vs. Admin |
| **Validación de entrada (Zod)** | Tipos, formatos, longitudes |
| **Privacidad de datos** | `public-catalog.ts` filtra: nunca expone `internal.*`, costes, notas, emails privados |
| **Auditoria (AuditLog)** | Quién cambió qué, cuándo, por qué (cálculo de estimaciones, publicaciones, etc) |
| **Rate limiting (antispam)** | 5 solicitudes por IP cada 10 minutos |
| **Honeypot (formularios)** | Campo trampa invisible detecta bots |
| **CORS** | (Futuro) Restringir orígenes si hay API externa |

### Datos que NUNCA se exponen a clientes

- `internal.costPrice` (precio de compra)
- `internal.notes` (notas del equipo)
- `internal.supplier` (proveedor)
- Detalles de solicitudes de otros clientes
- Sesiones de admin
- Rutas internas (/api/v1/admin/*)

---

## 6. Integración con Mi Taller (Futuro)

```
Mi Taller (sistema operativo)
            ↓
API v1 pública (futuro)
  GET /api/v1/admin/tasks          (tareas desde Mi Taller)
  POST /api/v1/admin/tasks/[id]/update
  GET /api/v1/admin/inventory      (stock desde Mi Taller)
            ↓
Contenedor inyecta TaskService, InventoryService
            ↓
Admin ve en panel:
  • Estado del trabajo (en diseño, fabricación, instalación)
  • Stock actualizado automáticamente
  • Estimaciones sincronizadas
            ↓
Web pública muestra:
  • "Tiempo de entrega: 15 días hábiles" (desde Mi Taller)
  • Stock: "3 unidades disponibles" (desde Mi Taller)
```

---

## 7. Configuradores Paramétricos 3D (Futuro)

```
Usuario en web selecciona:
  • Material (iroko, pino, composit)
  • Medidas (ancho 1-3m, alto 0.5-2.5m)
  • Acabado (natural, barnizado, pintado)
  • Accesorios (barandilla, luces)
            ↓
ConfiguratorService calcula:
  • Precio dinámico (base + % material + % tamaño)
  • Tiempo de producción
  • Material necesario (m2, kg)
            ↓
Visor 3D (Three.js o similar):
  • Renderiza en tiempo real
  • Genera archivo DWG (CADwork)
            ↓
Opciones:
  • "Guardar configuración" → SavedConfiguration (futuro)
  • "Pedir presupuesto" → ContactRequest con JSON de config
```

---

## 8. Adaptadores Intercambiables

El proyecto soporta **persistencia dual** sin código duplicado:

| Función | JSON | Prisma |
|---------|------|--------|
| Desarrollo local | ✅ | ✅ |
| Testing | ✅ | ✅ |
| Producción | ❌ | ✅ |

**Cómo:** El contenedor (`container.ts`) inyecta `PrismaRepositories` **o** `JsonRepositories` según `DATABASE_URL`.

```typescript
// container.ts
const contentRepository = process.env.DATABASE_URL?.includes('sqlite:file:')
  ? new JsonRepositories()
  : new PrismaRepositories(prismaClient);
```

---

## 9. UI System (Design Tokens)

No se usa Tailwind. Los tokens se definen en TypeScript y se inyectan como variables CSS:

```typescript
// src/ui/theme/tokens.ts
const tokens = {
  colors: {
    brand: '#8B6F47',      // Madera
    accent: '#2D5016',     // Verde bosque
    text: '#1F1F1F',
    bg: '#FAFAF8',
  },
  typography: {
    fontFamily: 'Georgia, serif',
    h1: { size: '2.5rem', weight: 700 },
    body: { size: '1rem', weight: 400 },
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '2rem',
    xl: '4rem',
  },
};
```

Los componentes leen estos tokens **por CSS**, nunca hardcodean valores:

```css
/* src/ui/primitives/Button.module.css */
.button {
  background: var(--color-brand);
  color: var(--color-text);
  padding: var(--spacing-md) var(--spacing-lg);
  font-family: var(--font-family);
}
```

Tres temas predefinidos: `wood` (madera), `forest` (bosque), `admin` (profesional).

---

## 10. Testing

Vitest está configurado. Tests actuales:

- Validación de esquemas Zod
- Cálculo de precios
- Lógica de estimador
- Publicación (relaciones, validaciones)

**Patrón:** Cada feature con cambios de lógica debe tener su test correspondiente.

---

## 11. SEO y Sitemap

- `robots.ts`: Dinámico (respecta status=published/archived)
- `sitemap.ts`: Dinámico (incluye todas las rutas públicas + alternativas de idioma futuras)
- `JsonLd.tsx`: Datos estructurados (empresa, producto, FAQ, breadcrumbs)

---

## 12. Decisiones de Diseño Importantes

| Decisión | Por qué |
|----------|---------|
| **Versioning Draft/Published** | Permite editar sin afectar lo que ven clientes; control editorial |
| **Slug como URL primaria** | SEO, URLs amigables, cambios sin romper links (slugHistory) |
| **Zod en dominio** | Validación tipada, independiente de DB |
| **Contenedor singleton** | Una única instancia de dependencias, thread-safe |
| **Tokens CSS (no Tailwind)** | Control visual centralizado, fácil cambio de marca |
| **Composed components (notación punto)** | Ergonomía: `<Card><Card.Body>` vs `<Card><CardBody>` |
| **Prisma + JSON dual** | Flexibilidad: comienza con JSON, migra a Prisma sin refactor |

---

## 13. Próximas Fases

1. **PostgreSQL en producción** (hoy SQLite)
2. **Importación Excel** (parsear .xlsx, crear borradores)
3. **Mi Taller API** (sincronizar tareas, stock, tiempos)
4. **Configuradores paramétricos** (seleccionar medidas, precio dinámico)
5. **Visor 3D** (Three.js, exportar DWG)
6. **Múltiples idiomas** (i18n)
7. **Webhooks** (content.published → notificación)
8. **S3** (almacenamiento escalable)

---

**Autor:** Arquitecto Senior  
**Versión:** 1.0  
**Fecha:** 2026-12-02  
**Estado:** Documentación de arquitectura actual (sin cambios de código)
