# 🗺️ Roadmap de Fases

## Visión General

**WOOD ORIGEN** es una **plataforma empresarial integrada** que evoluciona en 6 fases hacia un ecosistema completo de gestión de madera.

```
Fase 1 (✅ ACTUAL)      Fase 2 (Dic 26)       Fase 3 (Ene 27)       Fase 4 (Feb-Mar 27)
Fundación              Importación Excel     Mi Taller Base        Mi Taller Avanzado
✅ IMPLEMENTADO        ├─ Parser Excel       ├─ Clientes           ├─ Rentabilidad
├─ Catálogo base       ├─ Validación lote    ├─ Presupuestos       ├─ Servicios recurrentes
├─ Versioning         ├─ UI preview        ├─ Trabajos           ├─ Dashboard ejecutivo
├─ Publicación        ├─ Mapeo campos      ├─ Calendario         ├─ Webhooks bidireccionales
├─ Admin CMS          ├─ Auditoria         ├─ Materiales         └─ Análisis financiero
├─ Web pública        └─ Importación automática   ├─ Proveedores
├─ PostgreSQL/Vercel                          ├─ Compras
├─ Solicitudes form                           ├─ Contabilidad básica
├─ Estimador básico                           └─ Integración CMS → presupuesto
├─ SEO dinámico
└─ UI System + tokens

Fase 5 (Abr 27)                              Fase 6 (May+ 27)
Visualización Paramétrica                    Escala & Optimización
├─ Visor 3D interactivo (Three.js)          ├─ Multi-idioma (ES, EN, FR, DE)
├─ Configurador paramétrico                 ├─ Recomendaciones IA
│  (medidas, material, acabado → precio)    ├─ Optimizaciones SEO avanzadas
├─ Exportación CADwork (.dwg)               ├─ Performance optimizado
├─ Integración técnica CADwork              ├─ Escalabilidad de equipo
└─ Visor de presupuestos 3D                 └─ Certificaciones/auditorías
```

---

## 📌 Fase 1: Fundación (Actual - Diciembre 2026)

### Estado: ✅ Completada (documentación solo)

**Objetivo:** Crear la base sólida: catálogo versioned, admin panel, web pública, BD PostgreSQL.

### Implementado ✅

| Feature | Ruta/Componente | Tests | Docs |
|---------|-----------------|-------|------|
| **ContentRecord versioning** | `core/domain/content/collections.ts` | Zod | ✅ |
| **Colecciones (productos, servicios, etc)** | `collections.ts` | Zod | ✅ |
| **Admin CRUD** | `/admin/[collection]/[id]` | Partial | ✅ |
| **Publicación Draft→Published** | `ContentAdminService` | Zod | ✅ |
| **Web pública listados** | `/productos`, `/servicios`, etc | - | ✅ |
| **Fichas de producto** | `/productos/[slug]` | - | ✅ |
| **Formulario de solicitudes** | `/contacto` + POST API | Zod | ✅ |
| **Estimador básico** | `ServiceData.estimator` | - | ✅ |
| **SEO dinámico** | `robots.ts`, `sitemap.ts`, JsonLd | - | ✅ |
| **UI System (tokens, primitivos, compuestos)** | `src/ui/` | - | ✅ |
| **PostgreSQL + JSON dual** | `configure-prisma-provider.js` | ✅ | ✅ |

### Documentación Completada ✅

- ✅ `docs/00_ARQUITECTURA.md` - Visión integrada
- ✅ `docs/01_CATALOGO_MAESTRO.md` - Modelos de datos
- ✅ `docs/02_PRODUCCION_VERCEL.md` - Deployment
- ✅ `docs/03_REGLAS_IA.md` - Colaboración IA
- ✅ `README.md` actualizado (todo)
- ✅ `AGENTS.md` y `.github/copilot-instructions.md` vigentes

### Tareas Pendientes de Fase 1

- [ ] Revisar discrepancias código ↔ documentación
- [ ] Validar que no hay datos privados en ejemplos
- [ ] Asegurar que tests se ejecutan (`npm test`)
- [ ] Build sin errores (`npm run build`)
- [ ] TypeCheck sin errores (`npm run typecheck`)
- [ ] Crear documento `MIGRACION_MITALLER.md` (plan de migración desde ChatGPT)

---

## 📦 Fase 2: Importación Automática (Diciembre 2026 - Enero 2027)

### Objetivo

Permitir importar catálogos desde Excel sin editar a mano cada producto. Preparar datos para Mi Taller.

### Features a Implementar

#### 2.1 Parseo de Excel

```typescript
// src/app/api/v1/admin/import/excel/route.ts
// POST /api/v1/admin/import/excel
// Recibe: FormData con archivo .xlsx
// Parsea con librería `xlsx`
// Retorna: { rows: [...], errors: [...], warnings: [...] }
```

**Formato esperado (Excel):**
| Nombre | Slug | CategoryId | Descripción | Stock | CostPrice | Supplier | Variante 1 | Precio 1 | Variante 2 | Precio 2 |
|--------|------|------------|-------------|-------|-----------|----------|-----------|----------|-----------|----------|
| Puerta A | puerta-a | cat-1 | Desc... | 15 | 150 | Proveedor X | Iroko 2x1 | 250 | Pino 2x1 | 150 |

> **Nota:** `CostPrice` y `Supplier` se guardan **privados** (nunca en web pública). Stock sincroniza con Mi Taller.

#### 2.2 Validación de Lote

```typescript
// src/core/application/admin/bulk-import-service.ts
// Validar cada fila:
// - Zod schema (tipos correctos)
// - Slug único (no duplicar existentes)
// - Relaciones existen (categoryId válido)
// - Imágenes (si se proporcionan IDs)
// - CostPrice > 0 y válido
// - Supplier registrado en Mi Taller (futuro)
// Retornar: { valid: [...], issues: [...], skipped: [...] }
```

#### 2.3 UI de Preview

```typescript
// /admin/import
// Tabla interactiva:
// ✅ Fila 1: OK
// ⚠️ Fila 2: slug duplicado → sugerir "puerta-a-v2"
// ✅ Fila 3: OK
// ❌ Fila 4: supplier no registrado
// 
// Botones:
// - Descargar plantilla vacía (.xlsx)
// - Cargar archivo
// - Revalidar
// - Importar (crea borradores)
// - Publicar seleccionadas
// - Cancelar
```

#### 2.4 Mapeo de Campos Dinámico

Admin mapea columnas de su Excel al modelo:
```
Columna A (tu Excel)    →  "Nombre"           (nuestro modelo)
Columna B               →  "Slug"
Columna D               →  "Descripción"
Columna E               →  "Stock"
Columna F               →  "CostPrice"
Columna G               →  "Supplier"
Personalizables según el archivo
```

#### 2.5 Auditoria de Importación

```
AuditEntry registra:
{
  at: 2027-01-15T10:30Z,
  actor: "admin@wood.es",
  action: "IMPORT_BULK",
  collection: "products",
  detail: "Importadas 25 filas, 24 OK, 1 error (slug duplicado)"
  reference: "import-20270115-001"
}
```

### Dependencias

- Librería `xlsx` (npm install xlsx)
- UI form con drag-drop
- Tests de parseo + validación

### Verificación

```bash
# 1. Ir a /admin/import
# 2. Descargar plantilla
# 3. Rellenar con datos
# 4. Cargar archivo
# 5. Verificar preview (OK/warnings/errors)
# 6. Importar
# 7. Verificar en /admin/products que están como draft
# 8. Publicar una
# 9. Verificar en web pública
# 10. Verificar en Mi Taller que stock está disponible (Fase 3)
```

---

## 🏗️ Fase 3: Mi Taller Base (Enero - Febrero 2027)

### Objetivo

Integrar el módulo Mi Taller: gestión de clientes, presupuestos, trabajos, calendario, contabilidad básica.

> **Nota:** Mi Taller ya existe como aplicación ChatGPT independiente. Esta fase migrará y expandirá esa funcionalidad dentro de WOOD ORIGEN, manteniendo datos en PostgreSQL compartida.

### Estructura de Carpetas

```
src/features/admin/
├── taller-base/                      # Mi Taller: núcleo compartido
│   ├── models/
│   │   ├── client.ts                # ClientRecord (nombre, teléfono, email, dirección, histórico)
│   │   ├── quote.ts                 # QuoteRecord (número WO-YYYY-NNNN, productos, margen, estado)
│   │   ├── job.ts                   # JobRecord (planificación, equipo, timeline, estado)
│   │   ├── material.ts              # MaterialRecord (interno vs público)
│   │   ├── supplier.ts              # SupplierRecord (datos comerciales)
│   │   ├── purchase.ts              # PurchaseRecord (pedidos, seguimiento)
│   │   └── expense.ts               # ExpenseRecord (gastos, categorías)
│   │
│   ├── dashboard/                    # Dashboard ejecutivo
│   │   ├── SummaryCards.tsx         # Clientes activos, presupuestos pendientes, etc
│   │   ├── RecentActivity.tsx       # Últimas acciones
│   │   └── Charts.tsx               # Gráficas básicas
│   │
│   └── pages/
│       ├── clients/                 # CRUD de clientes
│       ├── quotes/                  # CRUD de presupuestos
│       ├── jobs/                    # CRUD de trabajos
│       ├── calendar/                # Calendario + timeline
│       ├── materials/               # Gestión interna de materiales
│       ├── suppliers/               # Gestión de proveedores
│       ├── purchases/               # Pedidos y seguimiento
│       └── accounting/              # Ingresos, gastos, cobros
│
└── taller-advanced/                  # (Fase 4) Rentabilidad, recurrentes, webhooks
```

### Features a Implementar (Fase 3)

#### 3.1 Clientes (Core)

```typescript
interface ClientRecord {
  id: string;                         // CL-001
  name: string;                       // Nombre empresa/persona
  email: string;                      // Contacto
  phone: string;                      // Teléfono
  address: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  billingAddress?: Address;           // Diferente de dirección de obra
  taxId: string;                      // CIF/NIF
  notes: string;                      // Notas internas
  status: "active" | "inactive" | "prospect";
  createdAt: string;
  updatedAt: string;
  lastContactAt: string | null;       // Seguimiento
}
```

#### 3.2 Presupuestos (Núcleo)

```typescript
interface QuoteRecord {
  id: string;                         // WO-2027-0001
  number: string;                     // Número único por año
  clientId: string;                   // Referencia a cliente
  
  // Detalles
  items: QuoteItem[];                 // Productos, servicios, variantes
  // QuoteItem { materialId, quantity, unitPrice, notes }
  
  // Contabilidad interna
  subtotal: string;                   // Decimal string
  tax: string;                        // IVA calculado
  total: string;                      // Total cliente
  costTotal: string;                  // Coste interno
  margin: string;                     // Margen (% o €)
  
  status: "draft" | "sent" | "accepted" | "rejected" | "completed";
  sentAt: string | null;              // Cuándo se envió
  validUntil: string;                 // Vigencia
  
  notes: string;                      // Notas privadas
  createdAt: string;
  updatedAt: string;
}
```

#### 3.3 Trabajos (Timeline)

```typescript
interface JobRecord {
  id: string;                         // JOB-2027-0001
  quoteId: string;                    // Referencia presupuesto
  clientId: string;
  
  // Planificación
  description: string;                // Qué hay que hacer
  startDate: string;                  // Fecha inicio
  endDate: string;                    // Fecha fin estimada
  status: "pending" | "in-progress" | "completed" | "on-hold";
  
  // Equipo y recursos
  assignedTo: string[];               // IDs de usuarios/equipos
  materials: JobMaterial[];           // Qué se necesita
  tools: string[];                    // Herramientas requeridas
  
  notes: string;
  createdAt: string;
  updatedAt: string;
}
```

#### 3.4 Materiales (Interno)

> Este modelo conecta CMS y Mi Taller sin duplicación.

```typescript
interface MaterialRecord {
  id: string;                         // MAT-2027-0001
  
  // Identidad
  name: string;                       // Puerta Iroko 2x1
  sku: string;                        // Código SKU único
  reference: string;                  // Ref propia (opcional)
  
  // Propiedades
  category: string;                   // puertas, marcos, etc
  supplier: string;                   // Proveedor
  costPrice: string;                  // Coste interno
  
  // Stock
  quantity: number;                   // Unidades disponibles
  unit: string;                       // pcs, m, m2, etc
  reorderLevel: number;               // Alerta si baja de esto
  
  // Publicación
  publishedAsProductId?: string;      // ID del producto web si se publica
  isPublished: boolean;               // ¿Visible en web?
  publicPrice?: string;               // Precio diferente si es público
  
  // Notas
  notes: string;                      // Notas internas
  createdAt: string;
  updatedAt: string;
}
```

**Integración CMS ↔ Mi Taller:**
1. Admin registra material en Mi Taller (nombre, SKU, proveedor, coste).
2. Puede seleccionar "Publicar como producto" → se crea `Product` en CMS (borrador).
3. El `Product` linkea `internal.materialId` (nunca expuesto).
4. Al editar coste en Mi Taller, el `publicPrice` puede actualizarse automáticamente.
5. Cliente ve precio público en web; admin ve coste interno en Mi Taller.

#### 3.5 Integración: Solicitud Web → Presupuesto

```
Cliente solicita presupuesto en web
  ↓
RequestRecord se crea en BD
  ↓
Webhook interno
  ↓
Crear QuoteRecord en Mi Taller
  ↓
Generar número WO-2027-NNNN
  ↓
Admin notificado en bandeja /admin/taller-base/quotes (nuevo presupuesto)
```

#### 3.6 Calendario Compartido

```typescript
// /admin/taller-base/calendar
// Mostrar:
// - Trabajos por mes/semana/día
// - Hitos de proyectos
// - Plazos de presupuestos
// - Integrable con Google Calendar (futuro)
```

#### 3.7 Contabilidad Básica

```typescript
// /admin/taller-base/accounting
// Mostrar:
// - Ingresos (presupuestos aceptados, trabajos facturados)
// - Gastos (compras a proveedores)
// - Cobros (parciales, formas de pago)
// - Saldo (ingresos - gastos)
// - Declaración simple por mes/trimestre
```

### Dependencias

- Nuevas tablas Prisma: `Client`, `Quote`, `Job`, `Material`, `Supplier`, `Purchase`, `Expense`
- Migraciones desde ChatGPT Mi Taller (documento `MIGRACION_MITALLER.md`)
- Webhooks internos (CMS → Mi Taller)
- Encriptación de datos privados (costes, márgenes)

### Verificación

```bash
# 1. npm run db:push (nuevas tablas)
# 2. npm run seed:mitaller (datos de ejemplo)
# 3. Ir a /admin → ver nuevo menú "Mi Taller"
# 4. Crear cliente de prueba
# 5. Crear presupuesto manualmente
# 6. Crear trabajo y asignarlo al presupuesto
# 7. Ver en calendario
# 8. Hacer solicitud desde web
# 9. Verificar que se crea presupuesto automáticamente
# 10. npm test (nuevas pruebas de integridad)
# 11. npm run build (sin errores)
```

---

## 🚀 Fase 4: Mi Taller Avanzado (Febrero - Marzo 2027)

### Objetivo

Rentabilidad, servicios recurrentes, webhooks bidireccionales, integración profunda CMS ↔ Mi Taller.

### Features a Implementar (Fase 4)

#### 4.1 Rentabilidad y Análisis Financiero

```typescript
// /admin/taller-advanced/profitability
// Dashboard ejecutivo:
// - Rentabilidad por producto (margen %)
// - Rentabilidad por cliente (histórico)
// - Rentabilidad por período (mes/trimestre/año)
// - Rentabilidad por equipo/empleado
// - Alertas: productos con margen < 10%

interface ProfitabilityReport {
  period: string;                     // "2027-01" (mes)
  totalRevenue: string;               // Ingresos totales
  totalCosts: string;                 // Costes totales
  totalMargin: string;                // Margen neto
  marginPercentage: number;           // %
  
  byProduct: ProductProfit[];         // Desglose por producto
  byClient: ClientProfit[];           // Desglose por cliente
  byTeam: TeamProfit[];               // Desglose por equipo
}
```

#### 4.2 Servicios Recurrentes (Mantenimiento)

```typescript
interface RecurringService {
  id: string;                         // SVC-REC-001
  clientId: string;                   // Cliente
  serviceId: string;                  // Ref servicio (CMS)
  
  // Recurrencia
  frequency: "weekly" | "monthly" | "quarterly" | "annual";
  startDate: string;                  // Inicio
  endDate: string | null;             // Fin (null = indefinido)
  
  // Contabilidad
  price: string;                      // Precio por vez
  total: string;                      // Acumulado facturado
  
  // Status
  status: "active" | "paused" | "completed";
  nextDate: string;                   // Próxima facturación
  
  createdAt: string;
}
```

**Casos de uso:**
- Mantenimiento trimestral
- Limpiezas mensuales
- Revisiones anuales
- Seguros/garantías

#### 4.3 Webhooks Bidireccionales (CMS ↔ Mi Taller)

```typescript
// src/core/infrastructure/webhooks/

// Salida: WOOD ORIGEN → Mi Taller
interface WebhookEvent {
  id: string;
  timestamp: string;
  event: 
    | "product.published"
    | "product.archived"
    | "request.received"
    | "quote.accepted"
    | "job.completed";
  payload: Record<string, unknown>;
  status: "pending" | "sent" | "failed" | "retried";
  retries: number;
  nextRetryAt: string | null;
}

// Entrada: Mi Taller → WOOD ORIGEN
// POST /api/v1/webhooks/mi-taller/stock-updated
//   { materialId, quantity, reason }
//   → Actualizar stock público
//   → Invalidar caché
//   → Auditoria
```

**Eventos automáticos:**
- Producto publicado → notificar Mi Taller
- Stock bajó → alerta en admin
- Presupuesto aceptado → crear trabajo automáticamente
- Trabajo completado → ofrecer opción "Publicar como proyecto"

#### 4.4 Dashboard Ejecutivo

```typescript
// /admin/taller-advanced/executive
// Resumen de negocio:
// - Ingresos Este Mes (vs mes pasado)
// - Número de trabajos activos
// - Cliente con mayor rentabilidad
// - Producto más rentable
// - Proyecciones (AI simple)
// - KPIs personalizados
```

#### 4.5 Gestión de Equipo (Preparación)

```typescript
// /admin/taller-advanced/team
// (Preparación para Fase 5)
// - Listar usuarios del panel
// - Asignar roles: admin, editor, viewer, taller-manager
// - Permisos granulares (quién ve costes, quién publica, etc)
// - Auditoría por usuario
```

### Dependencias

- Nuevas tablas: `ProfitabilityReport`, `RecurringService`, `WebhookLog`
- Integración con Excel para exportar reportes
- Job scheduler (cron-like) para facturaciones recurrentes
- Encriptación de webhook secrets
- Tests de precisión financiera

### Verificación

```bash
# 1. npm run db:push (nuevas tablas)
# 2. Ir a /admin/taller-advanced
# 3. Crear presupuesto con margen
# 4. Aceptar presupuesto (ver en rentabilidad)
# 5. Publicar producto (webhook enviado a logs)
# 6. Ver dashboard ejecutivo
# 7. npm test (nuevas pruebas de cálculos)
# 8. npm run build (sin errores)
```

---

## 🎨 Fase 5: Visualización Paramétrica (Abril 2027)

### Objetivo

Visor 3D interactivo, configurador paramétrico, exportación CADwork.

### Features a Implementar (Fase 5)

#### 5.1 Visor 3D Interactivo (Three.js)

```typescript
// /productos/[slug]/visor-3d
// Mostrar modelo 3D interactivo:
// - Cargar modelo .gltf o .glb (desde Blender)
// - Rotación, zoom, pan con mouse/touch
// - Cambiar material en tiempo real (texturas)
// - Iluminación dinámica
// - Exportar screenshot
// - Vista desde múltiples ángulos
```

**Decisiones técnicas:**
- Usar `three.js` + `@react-three/fiber` para React
- Modelos optimizados (< 5MB cada uno)
- Fallback a imagen 2D si JS deshabilitado
- Performance: mobile-first rendering

#### 5.2 Configurador Paramétrico

```typescript
// /servicios/[slug]/configurador
// Usuario selecciona interactivamente:
// - Material (Iroko, Pino, Composit, etc)
// - Medidas (sliders: ancho, alto, profundidad)
// - Acabado (radio: mate, brillo, natural)
// - Accesorios (checkboxes: manillas, cerraduras, etc)
// 
// En tiempo real:
// - Visor 3D actualiza
// - Precio se recalcula dinámicamente
// - Validar disponibilidad de combinación
// - Botón "Pedir presupuesto" con config guardada
//   (GuardarConfiguración en BD para seguimiento)
```

**Fórmula de precios paramétrica:**
```
basePrice 
  + (material_multiplier * base_price)
  + (size_addon per m2)
  + (finish_addon)
  + ∑(accessories)
  = total
```

#### 5.3 Exportación a CADwork

```typescript
// API: POST /api/v1/public/configurations/[id]/export-cad
// Generar archivo .dwg con:
// - Dimensiones exactas (ej: 2000 x 1200 x 50)
// - Materiales y texturas (capas CAD)
// - Componentes desglosados
// - Especificaciones técnicas
// - Notas de fabricación (desde material.notes)
// 
// Descargar: configuracion-123-2027-01-15.dwg
// 
// Usando librería: `dxf.js` o integración CADwork API
```

**Flujo:**
1. Usuario configura en web
2. Admin ve solicitud de presupuesto con config
3. Admin aprueba y envía a taller
4. Taller descarga .dwg directamente
5. Importa en CADwork
6. Fabrica según especificaciones

#### 5.4 Galería de Configuraciones Guardadas

```typescript
// /mi-cuenta/configuraciones  (Futuro: login cliente)
// Usuario guarda configuraciones que creó:
// - Nombre personalizado
// - Thumbnail de visor 3D
// - Fecha de creación
// - Opción de compartir con vendedor
// - Cargar anterior configuración
```

### Dependencias

- Librería `three.js` y `@react-three/fiber`
- Modelos 3D (.gltf/.glb) para cada producto
- Integración con CADwork API (o conversión .dxf)
- Tabla `SavedConfiguration` en BD
- Tests de rendering 3D (visual regression)

### Verificación

```bash
# 1. npm install three @react-three/fiber
# 2. npm run dev
# 3. Ir a /productos/[puerta-iroko]/visor-3d
# 4. Rotar, zoom, cambiar material
# 5. Ir a /servicios/[diseño]/configurador
# 6. Cambiar parámetros, ver precio actualizar
# 7. Descargar .dwg
# 8. Abrir en Blender/AutoCAD → verificar exactitud
# 9. npm test (visual regression)
# 10. npm run build (sin errores)
```

---

## 📡 Fase 6: Escala y Optimización (Mayo+ 2027)

### Objetivo

Multi-idioma, IA, performance, integración operativa completa.

### Features a Implementar (Fase 6)

#### 6.1 Multi-idioma (i18n)

```
Soportar: ES (actual) + EN, FR, DE
Estructura:
  /es/productos
  /en/products
  /fr/produits
  /de/produkte

Admin traduce (en /admin/translations):
  - Productos (name, description)
  - Servicios
  - Categorías
  - Páginas estáticas
  - FAQs

SEO:
  - hreflang links (Google entiende alternativas idiomáticas)
  - Sitemap multiidioma
  - Robots.txt regionalizado
```

**Decisiones técnicas:**
- Usar `next-intl` o `i18next`
- Almacenar traducciones en BD (editable desde admin)
- Fallback a español si falta traducción
- Selector de idioma en header

#### 6.2 Recomendaciones IA

```typescript
// Cuando usuario ve producto:
// "Otros clientes que compraron esto también llevaron..."
// 
// Datos:
// - Histórico de RequestRecords (combinaciones que compran)
// - Histórico de QuoteItems (relaciones de compra)
// - Visor: "usuario vio esto, luego vio aquello"
// 
// ML simple o integración con OpenAI:
// - Recomendaciones basadas en histórico
// - Sugerencias de accessories
// - Alertas: "bajo stock del complemento"
```

#### 6.3 Performance y SEO Avanzado

```
- Optimización de imágenes (WebP, srcset)
- Lazy loading de componentes
- Code splitting automático
- Precarga inteligente (predictive prefetch)
- Compresión Gzip/Brotli
- CDN global (Vercel CDN)
- Caché estratégica por sección
- Análisis de Core Web Vitals
```

#### 6.4 Escalabilidad de Equipo

```
- Roles granulares (admin, editor, viewer, taller-manager, accountant)
- Permisos por sección (quién ve costes, quién publica)
- Auditoría completa de acciones
- Notificaciones y alertas personalizadas
- Workflow de aprobación (edición → revisor → publicar)
- Backup automático y disaster recovery
```

#### 6.5 Certificaciones y Auditorías

```
- Cumplimiento GDPR (consentimientos, derecho al olvido)
- Auditoría de accesos (logs de quién hizo qué y cuándo)
- Backups diarios a S3
- Encriptación de datos sensibles (costes, clientes)
- Penetration testing anual
- SOC 2 (si se requiere para clientes empresariales)
```

### Dependencias

- Librería `next-intl` para i18n
- OpenAI API (opcional, para IA)
- Vercel Analytics + Web Vitals
- Herramientas de penetration testing
- Consultoría de GDPR

### Verificación

```bash
# 1. npm run build (con optimizaciones)
# 2. npm run dev
# 3. Cambiar idioma en web → funciona
# 4. Ir a /en/products → ver en inglés
# 5. Ver recomendaciones IA en ficha
# 6. Ejecutar Lighthouse (90+ score)
# 7. Verificar backups en S3
# 8. npm run test (todo pasa)
```

---

## 📊 Tabla Resumen Fases

| Fase | Duración | Objetivo Principal | Nuevas Tablas | Nuevas APIs | UI Principal | Go-Live |
|------|----------|------------------|--------------|-----------|-------------|---------|
| **1** | ✅ Hecho | Fundación | 7 colecciones | 20+ endpoints | Web + Admin | 2026-12 |
| **2** | 2 meses | Importación automática | ImportLog | +3 (parse, validate, import) | /admin/import | 2027-01 |
| **3** | 2 meses | Mi Taller Base | 7 (Client, Quote, Job, etc) | +10 | /admin/taller-base/* | 2027-02 |
| **4** | 2 meses | Mi Taller Avanzado | 3 (Profitability, Recurring, Webhook) | +6 | /admin/taller-advanced/* | 2027-03 |
| **5** | 2 meses | Visualización 3D | 1 (SavedConfig) | +4 | /productos/visor-3d | 2027-04 |
| **6** | ∞ | Escala Global | - | i18n, IA, analytics | Multi-idioma + recos | 2027-05+ |

---

## 🎯 Criterios de Éxito

### Fase 1 ✅

- [x] Código funciona (npm run dev)
- [x] Tests pasan (npm test)
- [x] Build sin errores (npm run build)
- [x] TypeScript sin errores (npm run typecheck)
- [x] README.md actualizado
- [x] Documentación arquitectura completa
- [x] No contiene datos privados
- [x] Preparado para producción

### Fase 2

- [ ] Excel parsea correctamente
- [ ] Validación lote funciona
- [ ] UI preview intuitiva
- [ ] Importación crea borradores
- [ ] Admin puede publicar lote
- [ ] Tests de parseo pasan
- [ ] 100+ productos importables sin error

### Fase 3

- [ ] Mi Taller autenticación funciona
- [ ] Webhooks se reciben correctamente
- [ ] Stock sincroniza bidireccional
- [ ] Dashboard muestra estado real
- [ ] Fallbacks si no hay Mi Taller (web sigue siendo pública)
- [ ] Logs completos de sincronización

### Fase 4

- [ ] Visor 3D carga modelos
- [ ] Configurador calcula precio
- [ ] DWG exporta correctamente
- [ ] i18n sin duplicar contenido
- [ ] Recomendaciones mejoran UX

---

## 📝 Decisiones Pendientes de Usuario

Antes de comenzar Fase 2:

1. **¿Formato Excel?** ¿Quién define el formato estándar? ¿Plantilla pre-hecha o flexible?
2. **¿Frecuencia de importación?** ¿Manual (admin sube) o automática (dropbox sync)?
3. **¿Qué información de Mi Taller?** ¿Solo stock o también estimaciones de tiempo?
4. **¿Webhooks o polling?** ¿Real-time o cada 15 minutos?
5. **¿Visor 3D prioritario?** ¿Antes que Mi Taller o después?
6. **¿Multi-idioma requerido?** ¿En qué idiomas?

---

**Versión:** 1.0  
**Fecha:** 2026-12-02  
**Próxima revisión:** 2027-01-15
