# FASE 2 — CHECKPOINT: Revisión de Cambios de Schema

> Estado: **Cambios de schema aplicados, pero necesita actualización de tipos y servicios.**

---

## ✅ Completado

1. **Análisis de requisitos complejos** (`FASE_2_REQUISITOS_COMPLEJOS.md`)
   - Presupuestos con múltiples partidas
   - Cobros como movimientos independientes (anti-duplicados)
   - Estados diferenciados (presupuestado, contratado, facturado, cobrado)
   - Relaciones con catálogo de materiales

2. **Actualización de Prisma schema** (`prisma/schema.prisma`)
   - ✅ Tabla `EstimateLineItem` (múltiples líneas de presupuesto)
   - ✅ Tabla `InvoiceLineItem` (múltiples líneas de factura)
   - ✅ Tabla `Payment` (movimientos de dinero con idempotency)
   - ✅ Relaciones corregidas: `Estimate`, `Invoice`, `Project`
   - ✅ Indices optimizados para búsquedas

3. **Actualización de tipos de dominio** (`entities.ts`)
   - ✅ Esquema `EstimateLineItemSchema`
   - ✅ Esquema `InvoiceLineItemSchema`
   - ✅ Esquema `PaymentSchema`
   - ✅ Esquemas `Estimate` e `Invoice` actualizados (ahora con `lineItems`)

4. **BD actualizada**
   - ✅ `npm run db:push` ejecutado sin errores
   - ✅ Tablas creadas en SQLite (dev.db)
   - ✅ Prisma Client generado

---

## ⚠️ Problemas Detectados (Necesita Fix)

### TypeScript Errors (20+ errores)

#### 1. Mappers desactualizados
- `backoffice-mappers.ts` usa esquemas OLD de Prisma
- Invoice vieja: `{ amount, paidDate, paidAmount, paymentMethod, ...}`
- Invoice nueva: `{ lineItems[], subtotalAmount, taxAmount, totalAmount, ...}`
- Estimate vieja: `{ productId, variantId, quantity, unitPrice, totalPrice }`
- Estimate nueva: `{ estimateNumber, lineItems[], totalAmount, discountAmount, ... }`

**Acción:** Reescribir mappers para reflejar nuevas tablas. Mappers deben:
- Queryar `InvoiceLineItem` para construir `lineItems[]` en memoria
- Queryar `EstimateLineItem` para construir `lineItems[]` en memoria
- Convertir fecha Prisma a string ISO
- No usar `any` (tipos explícitos)

#### 2. Servicios desactualizados
- `backoffice-service.ts` usa tipos OLD
- Lógica de invoice: `paidAmount, paidDate` → debe usar `Payment` table
- Lógica de estimate: simple → debe manejar `EstimateLineItem`

**Acción:** Refactorizar servicios:
- `createInvoice()`: crear factura + agregar líneas en loop
- `createEstimate()`: crear presupuesto + agregar líneas en loop
- `addPayment()`: registrar movimiento con idempotency key
- Dashboard: queries sobre `Invoice.lineItems`, `Payment` (sum amount)

#### 3. Puertos (interfaces) desactualizados
- `backoffice-ports.ts` define métodos para interfaces
- Repositories NEW necesitan: `InvoiceLineItemRepository`, `EstimateLineItemRepository`, `PaymentRepository`

**Acción:** Extender puertos:
- `export interface EstimateLineItemRepository { ... }`
- `export interface InvoiceLineItemRepository { ... }`
- `export interface PaymentRepository { ... addWithIdempotency() }`

#### 4. Repositorios desactualizados
- JSON repositories: `backoffice-json-repositories.ts` → solo tiene 5 clases (Customer, Project, Invoice, Expense, Estimate)
- Prisma repositories: `backoffice-prisma-repositories.ts` → idem

**Acción:** Implementar nuevas clases:
- `JsonEstimateLineItemRepository`
- `JsonInvoiceLineItemRepository`
- `JsonPaymentRepository`
- `PrismaEstimateLineItemRepository`
- `PrismaInvoiceLineItemRepository`
- `PrismaPaymentRepository`

---

## 🔧 Plan de Reparación (Próximas tareas)

### Fase 2.1: Tipos sin `any`

1. Actualizar mappers (`backoffice-mappers.ts`)
   - Eliminar casting con `as any`
   - Crear funciones de composición de LineItems
   - Tipado explícito

2. Crear mappers nuevos para líneas y pagos
   - `mapPrismaEstimateLineItem()`
   - `mapPrismaInvoiceLineItem()`
   - `mapPrismaPayment()`

### Fase 2.2: Puertos y Repositorios

3. Extender puertos (`backoffice-ports.ts`)
   - Interfaces para nuevas entidades

4. Implementar repositorios JSON y Prisma
   - 6 nuevas clases (3 JSON + 3 Prisma)
   - CRUD básico
   - Idempotency en Payment

### Fase 2.3: Servicios de negocio

5. Refactorizar `BackofficeService`
   - Métodos para lineItems
   - Métodos para pagos con anti-duplicados
   - Lógica de totalizadores

### Fase 2.4: Tests de Seguridad y Persistencia

6. Tests:
   - Crear presupuesto con 3+ partidas
   - Presupuesto → Proyecto → Factura
   - Cobros: anticipo + 2 pagos = total
   - Anti-duplicados: registrar pago 2 veces (idempotency)
   - Persistencia: restart app, verificar datos

---

## 📋 Checklist para Continuación

- [ ] TypeScript: 0 errores
- [ ] Mappers: sin `any`, con tipos explícitos
- [ ] Repositorios: 8 clases funcionales (5 + 3 nuevas)
- [ ] Servicios: métodos para lineItems y pagos
- [ ] Tests: 10+ casos (crud + presupuesto → factura → cobro)
- [ ] Verificación de seguridad: credenciales y BD locales no en Git
- [ ] README: actualizado con cambios

---

## 🚨 Notas Importantes

1. **No reinventar:** Se reutilizan mappers de customer, project, expense (¿NO CAMBIAR).
2. **Decimal consistency:** Todos los montos siguen como `string` decimal (no `Decimal` de Prisma).
3. **Auditoria:** `Payment.recordedBy`, `confirmedBy` son _strings_ de usuario (implementar en servicio).
4. **Idempotency:** `Payment.idempotencyKey = SHA256(estimateId + amount + date + method)` para detectar duplicados.
5. **No eliminar:** Invoices y Payments solo marcan status "cancelled" (nunca `DELETE`).

