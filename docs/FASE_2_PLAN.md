# FASE 2 — MI TALLER (Backoffice Privado)

**Objetivo:** Consolidar la trastienda privada (clientes, presupuestos, trabajos, cobros, gastos) como el motor operativo de WOOD ORIGEN.

**Dependencia:** FASE 1 ✅ completada (ver `docs/FASE_1_AUDITORIA.md`)

**Duración estimada:** 5-7 días de desarrollo autónomo.

**Autorización:** Puedes avanzar sin parar si las comprobaciones son satisfactorias.

---

## TAREAS

### 1️⃣ ANÁLISIS: Reutilizar módulos existentes

**Qué revisar:**
- ✅ `ContentRecord` versionado (ya existe)
- ✅ Puertos de persistencia (ya existen)
- ✅ Auditoría (ya funciona)
- ✅ Sesión admin (ya protegida)
- ✅ API privada (`/api/v1/admin/`)

**Qué no reinventar:**
- Estructura de datos versionada
- Rutas y permisos
- Almacenamiento multimedia

**Salida:** Documento "Reutilización de módulos" (si hay dudas).

---

### 2️⃣ PRIVACIDAD: Separación pública/privada

**Nuevas colecciones (backend: Mi Taller):**
1. `customers` — Contactos de clientes (teléfono, dirección, etc.)
2. `projects` — Trabajos/proyectos (cliente, fecha inicio/fin, estado)
3. `invoices` — Facturas/cobros (importe, fecha, estado pagado/pendiente)
4. `expenses` — Gastos (proveedor, concepto, importe)
5. `estimates` — Presupuestos (cliente, producto, cantidad, precio, estado)

**Esquema Zod (dominio):**
- Crear en `src/core/domain/backoffice/` carpeta nueva
- Tipos: `CustomerData`, `ProjectData`, `InvoiceData`, `ExpenseData`, `EstimateData`
- Validaciones básicas (email, teléfono, números positivos)

**Protección:**
- ✅ Nunca exponer estas colecciones en `/api/v1/public/`
- ✅ Solo accesibles en `/api/v1/admin/` (con sesión HMAC)
- ✅ Auditadas: quién modificó qué, cuándo

**Salida:**
- `src/core/domain/backoffice/entities.ts` (schemas)
- `src/core/domain/backoffice/collections.ts` (definiciones)

---

### 3️⃣ INFRAESTRUCTURA: Tablas Prisma

**Actualizar `prisma/schema.prisma`:**

```prisma
model Customer {
  id           String   @id
  name         String
  email        String   @unique
  phone        String?
  address      String?
  city         String?
  postalCode   String?
  country      String?
  taxId        String?  // NIF/CIF
  notes        String   @default("")
  createdAt    DateTime
  updatedAt    DateTime

  projects     Project[]
  invoices     Invoice[]
  estimates    Estimate[]
}

model Project {
  id           String   @id
  customerId   String
  customer     Customer @relation(fields: [customerId], references: [id])
  title        String
  description  String   @default("")
  startDate    DateTime
  endDate      DateTime?
  status       String   @default("in_progress") // in_progress | completed | on_hold
  budget       Decimal?
  createdAt    DateTime
  updatedAt    DateTime

  invoices     Invoice[]
  expenses     Expense[]
}

model Invoice {
  id           String   @id
  customerId   String
  customer     Customer @relation(fields: [customerId], references: [id])
  projectId    String?
  project      Project? @relation(fields: [projectId], references: [id])
  invoiceNumber String  @unique
  amount       Decimal
  taxRate      Decimal  @default(21)
  status       String   @default("pending") // pending | paid | overdue
  dueDate      DateTime
  paidDate     DateTime?
  notes        String   @default("")
  createdAt    DateTime
  updatedAt    DateTime
}

model Expense {
  id           String   @id
  projectId    String
  project      Project  @relation(fields: [projectId], references: [id])
  supplier     String
  concept      String
  amount       Decimal
  taxRate      Decimal  @default(21)
  date         DateTime
  notes        String   @default("")
  createdAt    DateTime
  updatedAt    DateTime
}

model Estimate {
  id           String   @id
  customerId   String
  customer     Customer @relation(fields: [customerId], references: [id])
  productId    String?
  quantity     Decimal?
  unitPrice    Decimal?
  totalPrice   Decimal?
  status       String   @default("draft") // draft | sent | accepted | rejected
  validUntil   DateTime?
  notes        String   @default("")
  createdAt    DateTime
  updatedAt    DateTime
}
```

**Pasos:**
1. Añadir modelos a `prisma/schema.prisma`
2. `npm run db:push` (or `db:migrate` si usas migraciones en prod)
3. `npm run db:studio` (opcional: verificar en UI)

**Salida:** Base de datos actualizada.

---

### 4️⃣ PERSISTENCIA: Adaptadores JSON + Prisma

**Crear repositorios en `src/core/infrastructure/persistence/`:**

```
├─ json-repositories.ts (actualizar con nuevas clases)
│  ├─ JsonCustomerRepository
│  ├─ JsonProjectRepository
│  ├─ JsonInvoiceRepository
│  ├─ JsonExpenseRepository
│  └─ JsonEstimateRepository
└─ (Prisma: src/core/infrastructure/prisma/prisma-repositories.ts)
   ├─ PrismaCustomerRepository
   ├─ PrismaProjectRepository
   ├─ ...
```

**Interfaz (puerto):**
```typescript
// src/core/application/ports/backoffice-ports.ts
export interface CustomerRepository { ... }
export interface ProjectRepository { ... }
// etc.
```

**Salida:** Repositorios funcionales para JSON y Prisma.

---

### 5️⃣ DOMINIO: Servicios de negocio

**Crear en `src/core/application/backoffice/`:**

```typescript
export class BackofficeService {
  constructor(
    private customers: CustomerRepository,
    private projects: ProjectRepository,
    private invoices: InvoiceRepository,
    private expenses: ExpenseRepository,
    private estimates: EstimateRepository,
    private audit: AuditLog,
    private clock: Clock,
    private ids: IdGenerator,
  ) {}

  // Clientes
  async listCustomers(): Promise<Customer[]> { ... }
  async createCustomer(data: CustomerData, actor: string): Promise<Customer> { ... }
  async updateCustomer(id: string, data: Partial<CustomerData>, actor: string): Promise<Customer> { ... }

  // Proyectos
  async listProjectsByCustomer(customerId: string): Promise<Project[]> { ... }
  async createProject(customerId: string, data: ProjectData, actor: string): Promise<Project> { ... }

  // Dashboard
  async getDashboardMetrics(): Promise<{ totalRevenue, outstandingPayments, activeProjects, ... }> { ... }

  // Búsqueda
  async searchCustomers(query: string): Promise<Customer[]> { ... }

  // Exportes
  async exportInvoices(filters: ...): Promise<Csv | Pdf> { ... }
}
```

**Reglas de negocio:**
- Una factura no se puede eliminar (solo marcar como cancelada).
- Un proyecto puede tener múltiples facturas y gastos.
- Búsqueda de clientes: por nombre, email o teléfono.
- Reporte: ingresos acumulados, gastos, margen.

**Salida:** Servicios funcionales, auditados.

---

### 6️⃣ API PRIVADA: Rutas REST (`/api/v1/admin/backoffice/*`)

**Endpoints de Clientes:**
```
GET    /api/v1/admin/backoffice/customers
  → { customers: [...] }
  
GET    /api/v1/admin/backoffice/customers/[id]
  → { customer: ... }

POST   /api/v1/admin/backoffice/customers
  body: { name, email, phone, address, ... }
  → { customer: ... }

PATCH  /api/v1/admin/backoffice/customers/[id]
  body: { name?, email?, ... }
  → { customer: ... }

GET    /api/v1/admin/backoffice/customers/search?q=foo
  → { results: [...] }
```

**Endpoints de Proyectos:**
```
GET    /api/v1/admin/backoffice/projects
  → { projects: [...], metrics: { totalBudget, completed, inProgress, ... } }

POST   /api/v1/admin/backoffice/customers/[id]/projects
  body: { title, description, startDate, budget, ... }

GET/PATCH/DELETE similar a Clientes
```

**Endpoints de Facturas/Cobros:**
```
GET    /api/v1/admin/backoffice/invoices
GET    /api/v1/admin/backoffice/invoices/[id]
POST   /api/v1/admin/backoffice/projects/[id]/invoices
PATCH  /api/v1/admin/backoffice/invoices/[id] (marcar pagada, cambiar estado)
```

**Protección:**
- ✅ Requerir sesión admin en todos
- ✅ No exponer datos internos de productos (cost, margin)
- ✅ Auditar cada cambio

**Salida:** 15-20 endpoints funcionales, testeados.

---

### 7️⃣ ADMIN UI: Paneles de gestión

**Crear componentes en `src/features/admin/`:**

```
├─ BackofficeShell.tsx          ← layout: sidebar + main
├─ CustomersPanel.tsx           ← lista, crear, editar
│  ├─ CustomerForm.tsx
│  └─ CustomerDetail.tsx
├─ ProjectsPanel.tsx
│  ├─ ProjectForm.tsx
│  └─ ProjectDetail.tsx
├─ InvoicesPanel.tsx
├─ ExpensesPanel.tsx
└─ BackofficeMetrics.tsx        ← dashboard: ingresos, gastos, margen
```

**Rutas en `/admin/(panel)/`:**
```
├─ backoffice/
│  ├─ page.tsx                  ← Dashboard (resumen, gráficos)
│  ├─ clientes/page.tsx         ← Lista de clientes
│  ├─ clientes/[id]/page.tsx    ← Detalle + edición
│  ├─ clientes/[id]/proyectos   ← Proyectos de cliente
│  ├─ proyectos/page.tsx        ← Lista de proyectos
│  ├─ facturación/page.tsx      ← Invoices + análisis
│  └─ gastos/page.tsx           ← Expenses
```

**Componentes reutilizables (de `src/ui/`):**
- `Table` — lista paginada
- `Form` — entrada de datos con validación
- `Modal` — crear/editar en modal
- `Card` — métrica o resumen
- `Chart` (futuro) — gráficos de ingresos/gastos

**Salida:** UI funcional, integrada con API.

---

### 8️⃣ CONEXIÓN CATÁLOGO ↔️ BACKOFFICE

**Vínculo 1: Presupuesto desde producto**
- Cliente selecciona producto en `/productos/[slug]`
- Rellena "Solicitar presupuesto" (cantidad, medidas, etc.)
- Se crea automáticamente un `Estimate` en backoffice
- Admin lo ve en "Presupuestos pendientes" de `/admin/.../facturación`

**Vínculo 2: Proyecto desde presupuesto**
- Admin aprueba presupuesto → se genera `Project`
- Proyecto enlaza cliente + producto + cantidad

**Vínculo 3: Factura desde proyecto**
- Project con estado `completed` → generar `Invoice`
- Invoice vinculada a cobro

**Salida:** Flujo de orden → presupuesto → proyecto → factura funcional.

---

### 9️⃣ DATOS: Limpiar + Seed (opcional)

**Si usas JSON:**
- Crear `/data/customers.json`, `/data/projects.json`, etc.
- Seed opcional en `src/core/infrastructure/mock/seed-backoffice.ts`
- En producción: datos reales desde la web o carga manual.

**Si usas Prisma:**
- `prisma/seed.ts` carga clientes/proyectos de demostración
- En prod: migraciones puras (cero seeds falsas).

**Salida:** Datos de trabajo (vacíos o con ejemplos de desarrollo).

---

### 🔟 TESTS: Casos de Fase 2

**Crear en `tests/`:**

```
├─ backoffice.spec.ts
│  ├─ CustomerRepository (crear, actualizar, listar, búsqueda)
│  ├─ ProjectRepository (relaciones con customers)
│  ├─ BackofficeService (reglas de negocio)
│  └─ API endpoints (protección, auditoría)
└─ integration/backoffice-flow.spec.ts
   ├─ Cliente → Presupuesto → Proyecto → Factura
   └─ Auditoría registra todo
```

**Cobertura mínima:** 70% (nuevas rutas + services).

**Salida:** Tests en verde ✅.

---

### 1️⃣1️⃣ DOCUMENTACIÓN

**Actualizar:**
1. `README.md` → sección "Mi Taller" (cómo gestionar clientes, etc.)
2. `docs/API.md` → endpoints de backoffice
3. `docs/PRISMA.md` → nuevas tablas (si cambias schema)
4. `docs/ARQUITECTURA.md` → nuevas capas de backoffice
5. Crear `docs/FASE_2_MITALLER.md` (registro de lo hecho)

**Salida:** Docs completas, ejemplos de uso.

---

## DECISIONES CRÍTICAS (elige antes de empezar)

| Decisión | Opción A | Opción B | Recomendación |
|---|---|---|---|
| **BD: JSON o Prisma desde ya?** | Continuar JSON (simple) | Cambiar a Prisma inmediato | JSON por ahora, Prisma al final |
| **Facturas: manual o automática?** | Admin crea manualmente | Se generan al completar proyecto | Manual (control total) |
| **Búsqueda avanzada en prod?** | ElasticSearch | Filtros SQL simples | SQL simples (es suficiente) |
| **Exportar a PDF?** | Sí (librerías) | Solo CSV | Mínimo: CSV (opcional: PDF después) |
| **Integración de pagos?** | Stripe/PayPal | Marcar manual | Después de Fase 3 (opcional) |

---

## COMPROBACIONES FINALES (cada bloque)

✅ **Después de tareas 2-5 (Backend):**
```bash
npm run typecheck     # cero errores
npm test              # tests verdes
npm run build         # build correcto
```

✅ **Después de tareas 6-7 (API + UI):**
```bash
npm run dev           # servidor levanta
# Prueba manual en http://localhost:3000/admin/backoffice
```

✅ **Después de tarea 11 (Todo):**
```bash
npm run build         # build final
# Docs actualizadas ✅
# Cambios en Git sin subir (esperar aprobación)
```

---

## PRÓXIMOS PASOS DESPUÉS DE FASE 2

**FASE 3 — CATÁLOGO COMERCIAL** (tarimas como categoría piloto):
- Imágenes reales desde `docs/referencias/`
- Fichas de productos (nombre, descripción, precio, acabados)
- Calculadora de superficie
- Presupuestos desde producto → backoffice

**Inicio:** Cuando Fase 2 esté en verde ✅.

---

**Plan de Fase 2 creado por:** Copilot (GitHub)  
**Fecha:** 2024-12-19  
**Estado:** Listo para comenzar
