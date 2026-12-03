# FASE 2 — Requisitos Complejos de Presupuestos y Cobros

> Análisis de funcionalidades originales de Mi Taller + validación de que el modelo de datos las soporta.

---

## 1. PRESUPUESTOS: Múltiples Partidas y Detalles

### Problema actual
El schema de `Estimate` es demasiado simple:
```typescript
// ❌ Actual: solo 1 producto/variante por presupuesto
{
  productId, variantId, quantity, unitPrice, totalPrice, ...
}
```

### Requisito real
Un presupuesto debe tener:
- **Múltiples partidas** (líneas de detalle)
- Cada partida puede ser:
  - Producto del catálogo (con variante)
  - Material a granel (m², m³, piezas, kg)
  - Servicio (mano de obra, transporte, etc.)
  - Costo de residuos/retira
- Detalles por partida:
  - Concepto/descripción
  - Cantidad (unidad: m², m³, piezas, kg, h)
  - P.U. (precio unitario)
  - % descuento (opcional)
  - Importe subtotal
- **Totalizador**:
  - Subtotal (suma partidas)
  - % IVA (21%, 10%, 4% según tipo)
  - Total impuestos
  - Total a cobrar (bruto)
- **Márgenes**:
  - % margen de ganancia (interno, solo admin)
  - Coste real estimado
  - Margen €
- **Estados**:
  - `draft` — borrador
  - `sent` — enviado a cliente
  - `accepted` — aceptado (→ vincula a Project)
  - `rejected` — rechazado
  - `expired` — caducado
  - `converted_to_invoice` — facturado
  - `converted_to_job` — trabajo generado

### Solución: Tabla `EstimateLineItem`

**Nueva tabla:**
```prisma
model EstimateLineItem {
  id              String   @id
  estimateId      String
  estimate        Estimate @relation(fields: [estimateId], references: [id], onDelete: Cascade)
  
  # Referencia (opcional, si es producto catálogo)
  productId       String?
  variantId       String?
  
  # Detalles de partida
  concept         String                        # "Tarima iroko, 2m x 1m"
  quantity        Decimal   @default(0)
  unit            String    @default("un")      # un | m² | m³ | kg | h | piezas
  unitPrice       Decimal
  discountPercent Decimal   @default(0)         # 0-100
  discountAmount  Decimal?                      # calculado
  subtotalAmount  Decimal                       # quantity * unitPrice - discountAmount
  
  # Auditoría
  sequence        Int                           # orden dentro del presupuesto
  createdAt       DateTime
  updatedAt       DateTime
}

model Estimate {
  id              String   @id
  customerId      String
  customer        Customer @relation(fields: [customerId], references: [id])
  projectId       String?                       # si → Project (después de aceptar)
  
  # Referencia pública
  estimateNumber  String   @unique              # "WO-2026-0042"
  
  # Líneas
  lineItems       EstimateLineItem[]
  
  # Totalizador
  subtotalAmount  Decimal   @default(0)         # suma subtotales
  discountAmount  Decimal   @default(0)         # descuento global (€)
  discountPercent Decimal   @default(0)         # descuento global (%)
  taxableAmount   Decimal   @default(0)         # (subtotal - descuento)
  taxRate         Decimal   @default(21)        # 21%, 10%, 4%
  taxAmount       Decimal   @default(0)         # taxableAmount * taxRate / 100
  totalAmount     Decimal   @default(0)         # taxableAmount + taxAmount
  
  # Márgenes (interno, no ve cliente)
  estimatedCost   Decimal?                      # suma costes reales estimados
  marginPercent   Decimal?                      # (totalAmount - estimatedCost) / totalAmount * 100
  marginAmount    Decimal?                      # totalAmount - estimatedCost
  
  # Estado y validez
  status          String   @default("draft")    # draft | sent | accepted | rejected | expired | converted_to_job | converted_to_invoice
  validUntil      DateTime?
  sentAt          DateTime?
  acceptedAt      DateTime?
  
  # Metadatos
  source          String   @default("manual")   # manual | web_product | web_request | request_form
  sourcePage      String?                       # URL si viene de web
  customNotes     String   @default("")         # notas del cliente
  internalNotes   String   @default("")         # solo admin
  
  createdAt       DateTime
  updatedAt       DateTime
  
  # Relaciones
  invoices        Invoice[]  # 1 presupuesto → múltiples facturas (parciales)
  payments        Payment[]  # cobros contra este presupuesto
}
```

---

## 2. COBROS: Movimientos Independientes (Anti-duplicados)

### Problema actual
El schema de `Invoice` asume 1 factura = cobro único.

```typescript
// ❌ Actual: confunde factura con cobro
{
  amount, paidDate, paidAmount, status: "paid" | "pending"
}
```

**Problemas:**
- No permite anticipos (cobra antes de facturar)
- No permite 3 etapas de pago
- Riesgo de duplicar movimientos si se modifica `paidAmount`

### Requisito real
**Flujo contable real:**

```
1. Se crea presupuesto: "Total a cobrar: 1000€"
   - Estado: pendiente cobro
   - Presupuestado: 1000€

2. Cliente paga anticipo de 300€
   - Se registra movimiento de pago (Payment)
   - Presupuestado: 1000€
   - Cobrado: 300€
   - Pendiente: 700€

3. Se genera trabajo (Project)
   - Estado: in_progress
   - Se factura primer hito: 400€ (factura #1)
   - Cobrado: 300€ (anticipo)
   - Facturado: 400€
   - Pendiente cobro: 100€

4. Cliente paga 2º hito: 350€
   - Cobrado: 300€ + 350€ = 650€
   - Facturado: 400€ + 300€ = 700€
   - Pendiente: 350€

5. Trabajo se cierra, factura final: 300€
   - Facturado: 700€ + 300€ = 1000€
   - Cobrado: 650€ + 300€ = 950€
   - Pendiente: 50€
```

**Tabla `Payment` (movimientos de dinero):**

```prisma
model Payment {
  id              String   @id
  
  # Referencia
  estimateId      String
  estimate        Estimate @relation(fields: [estimateId], references: [id])
  
  projectId       String?
  project         Project? @relation(fields: [projectId], references: [id])
  
  invoiceId       String?
  invoice         Invoice? @relation(fields: [invoiceId], references: [id])
  
  # Detalles
  amount          Decimal  @default(0)
  method          String                        # "transfer" | "cash" | "check" | "card"
  reference       String?                       # nº cheque, nº transferencia, etc.
  
  # Validez
  date            DateTime
  status          String   @default("recorded")  # recorded | confirmed | cancelled
  
  # Prevención de duplicados: idempotency
  idempotencyKey  String   @unique              # hash de (estimateId, amount, date, method)
  
  # Auditoría
  recordedBy      String                        # usuario admin
  confirmedAt     DateTime?
  confirmedBy     String?
  
  notes           String   @default("")
  createdAt       DateTime
  updatedAt       DateTime
}
```

**Tabla `Invoice` (documentos fiscales):**

```prisma
model Invoice {
  id              String   @id
  
  # Referencia
  estimateId      String?
  estimate        Estimate? @relation(fields: [estimateId], references: [id])
  
  projectId       String
  project         Project  @relation(fields: [projectId], references: [id])
  
  customerId      String
  customer        Customer @relation(fields: [customerId], references: [id])
  
  # Número fiscal
  invoiceNumber   String   @unique              # "2026-0042-001"
  
  # Líneas (copiadas del presupuesto o editadas)
  lineItems       InvoiceLineItem[]
  
  # Totalizador
  subtotalAmount  Decimal
  taxRate         Decimal  @default(21)
  taxAmount       Decimal
  totalAmount     Decimal
  
  # Vinculación a cobros
  payments        Payment[]    # suma de payments = cobrado
  
  # Estado fiscal
  status          String   @default("draft")    # draft | issued | sent | paid | partial | overdue | cancelled
  issuedAt        DateTime
  dueDate         DateTime
  
  notes           String   @default("")
  createdAt       DateTime
  updatedAt       DateTime
  
  # Validación: no se puede borrar (solo cancelar)
  @@unique([projectId, invoiceNumber])
}

model InvoiceLineItem {
  id              String   @id
  invoiceId       String
  invoice         Invoice  @relation(fields: [invoiceId], references: [id], onDelete: Cascade)
  
  concept         String
  quantity        Decimal
  unit            String
  unitPrice       Decimal
  discountPercent Decimal  @default(0)
  subtotalAmount  Decimal
  
  sequence        Int
  createdAt       DateTime
  updatedAt       DateTime
}
```

---

## 3. ESTADOS DIFERENCIADOS

### Presupuesto → Proyecto → Factura → Cobro

```
┌─ PRESUPUESTADO
│  └─ Estimate (status: draft | sent | accepted | rejected)
│     └─ amount: 1000€
│
├─ CONTRATADO
│  └─ Project creado a partir de Estimate aceptado
│     └─ budget: 1000€
│
├─ FACTURADO
│  └─ Invoice (documento fiscal)
│     └─ totalAmount: 400€ (parcial 1)
│     └─ totalAmount: 400€ (parcial 2)
│     └─ totalAmount: 200€ (parcial 3)
│
└─ COBRADO / PENDIENTE
   └─ Payment (movimiento de dinero)
      └─ amount: 300€ (anticipo, antes de facturar)
      └─ amount: 350€ (parcial 1)
      └─ amount: 300€ (parcial 2)
      └─ amount: 50€ (saldo final)
      └─ Cobrado: 1000€ ✅
      └─ Pendiente: 0€
```

---

## 4. CATÁLOGO: Materiales → Presupuestos → Productos Públicos

### Relaciones

```
┌─────────────────────────────────────┐
│   Central de Compras (Excel)        │  ← Importación
│   - Categoría                       │
│   - Familia material                │
│   - Referencia (ej: IRK-2x1)        │
│   - Descripción técnica             │
│   - Proveedor                       │
│   - P.U. compra                     │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│   MATERIAL (Tabla privada)          │  ← Admin: gestiona
│   - reference                       │
│   - name                            │
│   - costPrice (p.u. compra)         │
│   - suppliers (relación)            │
│   - category                        │
└─────────────────────────────────────┘
            ↓↓↓
 ┌──────────┴──────────┬──────────┐
 ↓                     ↓          ↓
Presupuesto      Proyecto      Producto
(EstimateLineItem) (Project)   Público
                             (Product)
│                            │
├─ Referencia material     └─ Se publica
├─ Cantidad                 desde admin
├─ P.U. presup.             con foto
├─ Descuento               y descripción
└─ Margen calc.
```

---

## 5. VALIDACIONES DE SEGURIDAD

### Prevención de duplicados

1. **Idempotency Key en Payment:**
   - Hash SHA-256 de (estimateId, projectId, amount, date, method)
   - Genera uniqueness constraint
   - Si se reintenta una petición HTTP, se reutiliza el Payment existente

2. **Auditoria completa:**
   - quién registró el pago
   - cuándo se confirmó
   - quién lo confirmó
   - estado: `recorded` → `confirmed` → pagado

3. **Estados no reversibles:**
   - Factura emitida: no se puede borrar (solo cancelar)
   - Pago confirmado: no se puede borrar (crear reversa)

### Validaciones de integridad

```
✓ totalAmount (Estimate) = suma(lineItems[subtotal]) - descuento + IVA
✓ Cobrado (Payment) + Pendiente = Facturado (Invoice total)
✓ Presupuestado ≥ Facturado (no facturar más de lo presupuestado)
✓ Margen = (Facturado - Coste) / Facturado * 100 (nunca negativo en ganancias)
✓ Payment.amount ≥ 0 (no negativos)
✓ Payment.amount ≤ totalAmount (no cobrar más que lo presupuestado/facturado)
```

---

## 6. ESTADOS DE PROYECTO

```prisma
status enum: [
  "in_progress",   // iniciado, no finalizado
  "completed",     // terminado (obra finalizada)
  "on_hold",       // pausado (p.ej. esperando cliente)
  "cancelled",     // cancelado (cliente cancela, no hay facturación)
]
```

---

## 7. PLAN DE IMPLEMENTACIÓN (FASE 2)

### Paso 1: Actualizar Prisma schema
- ✅ Crear tablas: `EstimateLineItem`, `Payment`, `InvoiceLineItem`
- Actualizar relaciones en `Estimate`, `Invoice`, `Project`

### Paso 2: Tipos de dominio (Zod)
- ✅ Crear esquemas: `EstimateLineItem`, `Payment`, `InvoiceLineItem`
- Actualizar esquemas: `Estimate`, `Invoice`, `Project`
- Validaciones de integridad

### Paso 3: Repositorios (JSON + Prisma)
- ✅ Implementar CRUD para nuevas entidades
- Anti-duplicados en Payment (idempotency)

### Paso 4: Servicios de dominio
- ✅ `createEstimate()` con múltiples líneas
- ✅ `acceptEstimate()` → genera Project
- ✅ `addPayment()` con idempotency
- ✅ `createInvoice()` desde Project
- ✅ Dashboard metrics (presupuestado, facturado, cobrado)

### Paso 5: API privada
- ✅ POST `/api/v1/admin/estimates` (con lineItems)
- ✅ GET `/api/v1/admin/estimates/[id]`
- ✅ POST `/api/v1/admin/payments` (con idempotency)
- ✅ GET `/api/v1/admin/projects/[id]/payments`
- ✅ Dashboard: `/api/v1/admin/dashboard/metrics`

### Paso 6: Tests
- ✅ Crear presupuesto con 3+ partidas
- ✅ Presupuesto → Proyecto → Factura
- ✅ Anticipo → 2º pago → pago final
- ✅ Prevención de duplicados
- ✅ Integridad de totales
- ✅ Persistencia tras reinicio

---

## 8. VERIFICACIÓN: Funcionalidades originales preservadas

| Funcionalidad | Status | Tabla | Notas |
|---|---|---|---|
| Crear cliente | ✅ | `Customer` | |
| Registrar presupuesto manualmente | ✅ | `Estimate` + `EstimateLineItem` | Ahora con múltiples partidas |
| Presupuesto desde solicitud web | ✅ | `Estimate` (source: web_product/request) | |
| Crear proyecto desde presupuesto | ✅ | `Project` + relación a `Estimate` | |
| Facturación (parcial, múltiple) | ✅ | `Invoice` + `InvoiceLineItem` | Nuevas líneas |
| Cobros (anticipos, 3 etapas) | ✅ | `Payment` + idempotency | Nuevas: movimientos independientes |
| Dashboard (ingresos, gastos, margen) | ✅ | Queries sobre Estimate, Invoice, Payment | |
| Búsqueda de clientes | ✅ | `CustomerRepository.search()` | |
| Auditoria (quién cambió qué) | ✅ | `AuditLog` existente | Se extiende a backoffice |
| Exportar (CSV, PDF) | 🔄 | Queries futuras | Fase 2.5 |

---

## Siguiente: Actualizar `prisma/schema.prisma`

