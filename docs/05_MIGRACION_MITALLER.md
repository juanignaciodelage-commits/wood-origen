# 📋 Plan de Migración: ChatGPT Mi Taller → WOOD ORIGEN (Fase 3)

## Resumen

Este documento describe cómo migrar los datos y funcionalidades de **Mi Taller** (aplicación ChatGPT independiente) hacia **WOOD ORIGEN** (plataforma integrada) sin perder información.

**Fase actual:** Fase 1 (web + CMS)  
**Migración prevista:** Fase 3 (Enero - Febrero 2027)  
**Responsabilidad:** Equipo de desarrollo + tú (exportaciones desde ChatGPT)

---

## 1. Qué es Mi Taller Hoy (ChatGPT)

Mi Taller es una aplicación de gestión empresarial dentro de ChatGPT que actualmente maneja:

### Datos

- **Clientes:** Nombre, teléfono, email, dirección, histórico de contactos.
- **Presupuestos:** Número manual, productos/servicios, precios, margen, estado.
- **Trabajos:** Descripción, fechas, equipo, materiales, estado de ejecución.
- **Materiales:** Referencias internas, proveedores, costes, stock.
- **Proveedores:** Datos comerciales, histórico de compras.
- **Compras:** Pedidos a proveedores, seguimiento, pagos.
- **Contabilidad:** Ingresos, gastos, cobros parciales.

### Limitaciones

- Almacenamiento depende de ChatGPT (sin BD persistente).
- No integrado con web comercial.
- Datos no automáticamente publicables.
- Sin sincronización con catálogo.

---

## 2. Qué Será Mi Taller en WOOD ORIGEN (Fase 3)

### Ubicación

```
Dentro de /admin/taller-base/*
│
├── clients/              # Gestión de clientes
├── quotes/               # Presupuestos WO-2027-NNNN
├── jobs/                 # Trabajos JOB-2027-NNNN
├── calendar/             # Calendario de proyectos
├── materials/            # Materiales internos + publicación web
├── suppliers/            # Proveedores
├── purchases/            # Compras y pedidos
└── accounting/           # Ingresos, gastos, cobros
```

### Mejoras

- ✅ BD persistente (PostgreSQL en Vercel).
- ✅ Integración con catálogo web (1 material = 1 producto o se publica como tal).
- ✅ Automatización: web solicitud → presupuesto automático.
- ✅ Versionado y auditoría completa.
- ✅ Acceso desde cualquier dispositivo (web, no dependencia de ChatGPT).
- ✅ Sincronización futura con Excel, 3D, CADwork.

---

## 3. Plan de Migración (Fase 3: Enero - Febrero 2027)

### Fase 3a: Preparación (1 semana - finales enero)

#### 3a.1 Exportación desde ChatGPT

**Tú:**
1. Abre Mi Taller en ChatGPT.
2. Solicita al prompt: "Exporta todos los datos de Mi Taller en CSV o JSON."
3. ChatGPT proporciona (posiblemente en varios archivos):
   - `clientes.csv` (nombre, teléfono, email, dirección, etc.)
   - `presupuestos.csv` (número, cliente, items, margen, estado)
   - `trabajos.csv` (descripción, fechas, estado, equipo)
   - `materiales.csv` (nombre, SKU, proveedor, coste, stock)
   - `proveedores.csv` (nombre, teléfono, email, condiciones)
   - `compras.csv` (proveedor, fecha, items, total, estado)
   - `contabilidad.csv` (tipo, fecha, concepto, monto, categoría)

**Equipo técnico:**
1. Recibe archivos.
2. Valida estructura y coherencia.
3. Identifica inconsistencias o datos faltantes.
4. Crea "mapa de migración" (cómo convertir campos ChatGPT → BD WOOD ORIGEN).

#### 3a.2 Preparación de BD

**Equipo técnico:**
1. Crea nuevas tablas en Prisma (`Client`, `Quote`, `Job`, `Material`, `Supplier`, `Purchase`, `Expense`).
2. Ejecuta `npm run db:push` en desarrollo y staging.
3. Prepara scripts de importación automáticos.

#### 3a.3 Testing

1. Importa datos de prueba en BD de desarrollo.
2. Verifica integridad (relaciones, tipos, restricciones).
3. Prueba vistas y operaciones básicas.

---

### Fase 3b: Importación (2 semanas)

#### 3b.1 Importación de Clientes

**Script:** `seed:clients`

```typescript
// Pseudo-código
for each row in clientes.csv {
  client = new Client({
    id: generateId("CL"),
    name: row.nombre,
    email: row.email,
    phone: row.teléfono,
    address: parseAddress(row.dirección),
    taxId: row.cif,
    status: "active",
    createdAt: row.fecha_creación || now(),
  });
  
  await db.client.create(client);
  
  // Auditoria
  await audit.log({
    action: "IMPORT_MIGRATE",
    collection: "clients",
    reference: client.id,
    detail: `Migrado desde ChatGPT Mi Taller`
  });
}
```

**Validaciones:**
- Email único.
- Teléfono con formato.
- Dirección completa.

**Resultado:** Tabla `Client` poblada con clientes.

#### 3b.2 Importación de Materiales

**Script:** `seed:materials`

> **Decisión clave:** ¿Cada material ChatGPT se convierte en:
> 1. Material privado en Mi Taller (no público).
> 2. Material + Producto público (si quieres que aparezca en web).
> 3. Ambos (versiones separadas)?
>
> **Recomendación:** Ambos (con link `material.publishedAsProductId`).

```typescript
// Para cada material ChatGPT:
// 1. Crear MaterialRecord en Mi Taller
// 2. Si está marcado "public", crear ProductRecord en CMS (borrador)

for each row in materiales.csv {
  // 1. Crear Material (privado)
  material = new Material({
    id: generateId("MAT"),
    name: row.nombre,
    sku: row.sku || generateSku(),
    supplier: row.proveedor,
    costPrice: row.coste,
    quantity: row.stock,
    unit: row.unidad || "pcs",
    isPublished: row.es_publicable,
    createdAt: row.fecha_creación || now(),
  });
  
  await db.material.create(material);
  
  // 2. Si es público, crear Product (borrador)
  if (row.es_publicable) {
    product = new Product({
      collection: "products",
      status: "draft",
      draft: {
        name: row.nombre,
        slug: generateSlug(row.nombre),
        description: row.descripción || "",
        images: [],
        publicPrice: row.precio_publico || "bajo consulta",
        internal: {
          materialId: material.id,
          costPrice: row.coste,
          supplier: row.proveedor,
          notes: `Importado de Mi Taller: ${row.sku}`
        }
      },
      createdAt: now(),
    });
    
    await db.content.create(product);
    
    // Linkear material → producto
    await db.material.update(material.id, {
      publishedAsProductId: product.id
    });
  }
  
  await audit.log({
    action: "IMPORT_MIGRATE",
    collection: "materials",
    reference: material.id,
    detail: `Migrado desde ChatGPT`
  });
}
```

**Validaciones:**
- SKU único.
- Proveedor existe.
- Precio válido (string decimal).

**Resultado:** Tabla `Material` poblada. `Product` borrador creados (revisar antes publicar).

#### 3b.3 Importación de Presupuestos

**Script:** `seed:quotes`

> **Nota:** Los números WO-XXXX se regeneran en WOOD ORIGEN (secuencial por año).

```typescript
for each row in presupuestos.csv {
  // 1. Buscar cliente (por email o nombre)
  clientId = findClientByEmail(row.cliente_email) 
             || findClientByName(row.cliente_nombre);
  
  if (!clientId) {
    // Crear cliente automáticamente si no existe
    clientId = await createClientFromQuote(row);
  }
  
  // 2. Parsear items (productos/servicios)
  items = parseQuoteItems(row.items_json);
  
  // 3. Crear Quote
  quote = new Quote({
    id: generateId("WO"),
    number: generateQuoteNumber(),  // WO-2027-0001, etc
    clientId,
    items,
    subtotal: row.subtotal,
    tax: row.iva,
    total: row.total,
    costTotal: row.coste_total,
    margin: row.margen,
    status: row.estado,  // "draft", "sent", "accepted", etc
    validUntil: row.valido_hasta,
    notes: row.notas,
    createdAt: row.fecha_creación || now(),
    sentAt: row.fecha_envio,
  });
  
  await db.quote.create(quote);
  await audit.log({
    action: "IMPORT_MIGRATE",
    collection: "quotes",
    reference: quote.id,
  });
}
```

**Validaciones:**
- Cliente existe.
- Items tienen precios válidos.
- Total = subtotal + IVA.
- Margen coherente.

**Resultado:** Tabla `Quote` poblada. Presupuestos disponibles en `/admin/taller-base/quotes`.

#### 3b.4 Importación de Trabajos

**Script:** `seed:jobs`

```typescript
for each row in trabajos.csv {
  // 1. Buscar presupuesto relacionado (si existe)
  quoteId = findQuoteByClient(row.cliente_id) 
            || findQuoteByDate(row.fecha_creacion);
  
  // 2. Crear Job
  job = new Job({
    id: generateId("JOB"),
    quoteId: quoteId || null,
    clientId: row.cliente_id,
    description: row.descripción,
    startDate: row.fecha_inicio,
    endDate: row.fecha_fin_estimada,
    status: row.estado,
    assignedTo: row.equipo || [],
    materials: parseMaterials(row.materiales_json),
    notes: row.notas,
    createdAt: row.fecha_creación || now(),
  });
  
  await db.job.create(job);
  await audit.log({
    action: "IMPORT_MIGRATE",
    collection: "jobs",
    reference: job.id,
  });
}
```

**Resultado:** Tabla `Job` poblada. Trabajos visibles en `/admin/taller-base/jobs` y calendario.

#### 3b.5 Importación de Proveedores y Compras

Similar a anteriores (scripts `seed:suppliers`, `seed:purchases`).

#### 3b.6 Importación de Contabilidad

**Script:** `seed:accounting`

Crear registros de `Expense` para gastos históricos.

---

### Fase 3c: Validación y Ajustes (1 semana)

#### 3c.1 Verificaciones Funcionales

**Checklist:**

```
✓ Clientes accesibles en /admin/taller-base/clients
✓ Presupuestos con números automáticos
✓ Trabajos linkedos a presupuestos
✓ Materiales visibles en Mi Taller y linkados a Productos CMS
✓ Proveedores con histórico de compras
✓ Contabilidad con cálculos correctos
✓ Auditoria registra todas las migraciones
✓ No hay datos duplicados
✓ Búsquedas funcionan (por cliente, SKU, fecha)
✓ Filtros funcionan (estado, período)
```

#### 3c.2 Calidad de Datos

1. Revisar registros con valores faltantes o anomalías.
2. Corregir manualmente o re-importar.
3. Comunicar con tú sobre inconsistencias.

#### 3c.3 Capacitación

Sesión breve: "Dónde está cada cosa en WOOD ORIGEN, cómo crearla, editarla, publicarla."

---

### Fase 3d: Go-Live (1 semana)

#### 3d.1 Backup Completo

```bash
# Backup de datos actuales (antes de migración definitiva)
npm run db:backup  # Genera dump PostgreSQL

# Backup de ChatGPT Mi Taller
# (Mantener como referencia, no borrar)
```

#### 3d.2 Migración en Producción

```bash
# En Vercel:
npm run db:push       # Crear tablas en prod
npm run seed:all      # Importar datos (scripts en orden)
```

#### 3d.3 Verificación en Producción

Mismo checklist de Fase 3c.

#### 3d.4 Comunicación Interna

"Mi Taller ya está en WOOD ORIGEN. La app de ChatGPT es histórica (no borrar)."

---

## 4. Formato de Archivos de Entrada

### CSV (desde ChatGPT)

**clientes.csv:**
```csv
id,nombre,email,teléfono,dirección,cif,fecha_creación,último_contacto,notas
CL-001,Empresa A,empresa@a.es,+34912345678,"Calle X, 123, Madrid",A12345678,2025-01-01,2025-12-20,"Cliente importante"
CL-002,Empresa B,empresa@b.es,+34934567890,"Avinguda Y, 456, Barcelona",B87654321,2025-06-15,2025-12-18,"Presupuesto pendiente"
```

**presupuestos.csv:**
```csv
número,cliente_email,estado,subtotal,iva,total,coste_total,margen,válido_hasta,fecha_envío,items_json,notas
WO-2024-0001,empresa@a.es,sent,"2500.00","525.00","3025.00","1800.00","702.78","2025-02-01","2025-01-15","[{name:Puerta Iroko,qty:2,price:1250}]","Presupuestado"
```

**materiales.csv:**
```csv
sku,nombre,categoría,proveedor,coste,precio_público,stock,unidad,es_publicable,descripción
IRO-2X1,Puerta Iroko 2x1,Puertas,Proveedor X,"150.00","250.00",15,pcs,true,"Puerta de iroko acabada"
PIN-1X1,Marco Pino 1x1,Marcos,Proveedor Y,"50.00",bajo consulta,8,pcs,false,"Uso interno"
```

---

## 5. Scripts de Migración (Implementación Fase 3)

Ubicación: `src/core/infrastructure/scripts/`

```
├── 00-migrate-clients.ts
├── 01-migrate-materials.ts
├── 02-migrate-quotes.ts
├── 03-migrate-jobs.ts
├── 04-migrate-suppliers.ts
├── 05-migrate-purchases.ts
├── 06-migrate-accounting.ts
├── index.ts                      # Ejecuta todos en orden
└── validate.ts                   # Verifica integridad post-migración
```

**Ejecución:**
```bash
# Desarrollo (con datos de prueba)
npm run migrate:dev

# Producción (con datos reales desde Vercel)
npm run migrate:prod              # Requiere confirmación
```

---

## 6. Rollback y Recuperación

Si algo falla durante migración:

```bash
# 1. Restaurar BD desde backup
npm run db:restore --from=2027-01-15T10-30-00Z

# 2. Revisar logs
cat logs/migration-2027-01-15.log

# 3. Corregir y re-intentar
npm run migrate:prod --force
```

---

## 7. Timeline (Fase 3)

| Semana | Hito |
|--------|------|
| Sem 1 (ene 20-26) | Exportación ChatGPT, validación estructura, scripts de desarrollo |
| Sem 2 (ene 27 - feb 2) | Importación en desarrollo, ajustes de datos, testing |
| Sem 3 (feb 3-9) | Migración staging, capacitación, pruebas finales |
| Sem 4 (feb 10-16) | Go-live producción, monitoreo 24h, ajustes si necesario |

---

## 8. Decisiones Pendientes de Usuario

1. **Números de presupuestos:** ¿Mantener números ChatGPT o regenerar secuenciales en WOOD ORIGEN?
   - Opción A: Regenerar (WO-2027-0001...) → más limpio.
   - Opción B: Mantener → histórico preservado.
   - **Recomendación:** Opción A (más profesional para adelante).

2. **Stock histórico de materiales:** ¿Importar stock actual de ChatGPT como "stock inicial" o crear registro de "restock" en Mi Taller?
   - Opción A: Stock actual = lo que hay.
   - Opción B: Crear transacción histórica.
   - **Recomendación:** Opción A.

3. **Datos de clientes duplicados:** Si hay clientes con nombres parecidos, ¿fusionar o mantener separados?
   - **Recomendación:** Revisar y decidir con tú antes de migración.

4. **Presupuestos rechazados:** ¿Importar con estado "rejected" o "archived"?
   - **Recomendación:** Importar con estado original, luego archivar si se prefiere.

---

## 9. Riesgos y Mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--|--|--|
| Datos incompletos en CSV | Media | Alto | Validación exhaustiva antes import |
| Pérdida de datos históricos | Baja | Alto | Backup completo + rollback scripts |
| Emails duplicados | Media | Medio | Deduplicación + merge scripts |
| Presupuestos mal relacionados | Media | Medio | Tests de integridad relacional |
| Performance lenta con muchos datos | Baja | Medio | Índices en BD, paginación, caché |

---

## 10. Referencia Rápida

```bash
# Desarrollo
npm run migrate:dev              # Test con datos ficticios

# Staging
npm run migrate:staging          # Test con datos reales (antes prod)

# Producción
npm run migrate:prod             # Go-live (requiere confirmación doble)

# Validación
npm run migrate:validate         # Verificar integridad post-migración

# Rollback
npm run db:restore --from=TIMESTAMP
```

---

**Documento creado:** 2026-12-03  
**Próxima revisión:** Enero 2027 (antes de Fase 3)  
**Responsable:** Equipo técnico + tú (decisiones)
