# Importación de datos y recursos — WOOD ORIGEN

> Este documento especifica dónde colocar datos futuros para que se importen correctamente en el sistema.

## 1. Estructura de carpetas para recursos

### Imágenes de productos
```
public/images/products/
├── tarimas/           # Fotos de tarimas (formato: JPEG/PNG, nombrar por referencia)
├── revestimientos/    # Fotos de revestimientos
├── pergolas/          # Fotos de pérgolas
├── vallas/            # Fotos de vallas
├── celosias/          # Fotos de celosías
├── casetas/           # Fotos de casetas
├── entramado-ligero/  # Fotos de entramado ligero
```

**Convención de nombres:** `{referencia}-{variante}.jpg`
- Ejemplo: `prd_pino-natural.jpg`, `prd_pino-blanco.jpg`

### Proyectos y trabajos realizados
```
public/images/projects/
├── {fecha-descripcion-breve}/
│   ├── 01-portada.jpg       # Foto principal
│   ├── 02-detalle1.jpg      # Detalles del trabajo
│   ├── 03-detalle2.jpg
│   └── ...
```

### Servicios
```
public/images/services/
├── mantenimiento/     # Fotos del servicio de mantenimiento
├── reparacion/        # Fotos de reparación
├── consultoria/       # Fotos de asesoramiento
└── ...
```

### Branding
```
public/images/brand/
├── logo.svg           # Logo principal (SVG preferido)
├── logo-dark.svg      # Logo versión oscura
├── favicon.ico        # Favicon
└── ...
```

---

## 2. Catálogo comercial JSON

**Ubicación para importar:**
```
docs/datos-para-importar/catalogo-comercial.json
```

**Estructura esperada:**
```json
{
  "prd_pino": {
    "id": "prd_pino",
    "collection": "products",
    "status": "published",
    "draft": {
      "slug": "pino-autoclave",
      "name": "Pino autoclave",
      "categoryId": "cat_tarimas",
      "familyId": "fam_tarimas_naturales",
      "description": "...",
      "specs": [
        { "label": "Grosor", "value": "27 mm, 32 mm" },
        { "label": "Anchura", "value": "120 mm, 145 mm" }
      ],
      "variants": [
        {
          "id": "var_pino_27",
          "name": "27 mm",
          "attributes": [{ "label": "Grosor", "value": "27 mm" }],
          "price": {
            "amount": "bajo consulta",
            "currency": "EUR",
            "unit": "m²",
            "indicative": false
          }
        }
      ]
    }
  }
}
```

**Reglas:**
- Usar IDs existentes (`cat_tarimas`, `fam_tarimas_naturales`, etc.)
- Priorizar campos reales (no inventes)
- Marcar precios con `"indicative": true` si no están confirmados
- Usar `"bajo consulta"` en lugar de un precio si no existe

---

## 3. Catálogo maestro — Excel

**Ubicación para importar:**
```
docs/datos-para-importar/catalogo-maestro.xlsx
```

**Hoja 1: Productos**
```
| Referencia | Familia     | Nombre           | Grosor | Anchura | Largo | Proveedor | Coste EUR | Stock |
|------------|-------------|------------------|--------|---------|-------|-----------|-----------|-------|
| prd_pino   | Tarimas     | Pino autoclave   | 27 mm  | 120 mm  | ...   | Proveedor | 15,50     | Sí    |
```

**Hoja 2: Proveedores**
```
| Nombre       | Contacto | Email | Teléfono | Términos de pago |
|--------------|----------|-------|----------|------------------|
| Proveedor A  | ...      | ...   | ...      | 30 días          |
```

**Hoja 3: Variantes**
```
| ID Producto | Variante | Atributo | Valor    |
|-------------|----------|----------|----------|
| prd_pino    | 27 mm    | Grosor   | 27 mm    |
| prd_pino    | 27 mm    | Anchura  | 120 mm   |
```

---

## 4. Proyectos y trabajos realizados

**Ubicación:**
```
docs/datos-para-importar/proyectos.json
```

**Estructura:**
```json
{
  "proyecto_masnou_2024": {
    "id": "proyecto_masnou_2024",
    "collection": "projects",
    "status": "published",
    "draft": {
      "slug": "tarima-terraza-masnou",
      "name": "Tarima para terraza | El Masnou",
      "description": "Proyecto de instalación de tarima de pino autoclave en vivienda unifamiliar...",
      "location": "El Masnou, Barcelona",
      "materials": ["Pino autoclave 27 mm"],
      "heroImageId": null,
      "galleryIds": []
    }
  }
}
```

**Reglas:**
- Usar ubicaciones reales (El Masnou, Barcelona, Maresme)
- NO inventar proyectos
- Especificar solo obras documentadas con fotos

---

## 5. Servicios

**Ubicación:**
```
docs/datos-para-importar/servicios.json
```

**Estructura:**
```json
{
  "svc_mantenimiento": {
    "id": "svc_mantenimiento",
    "collection": "services",
    "status": "published",
    "draft": {
      "slug": "mantenimiento-tarimas",
      "name": "Mantenimiento de tarimas",
      "description": "Reparación, restauración y mantenimiento preventivo de tarimas...",
      "features": [
        "Reparación de piezas deterioradas",
        "Aplicación de aceites y lasures",
        "Sustitución modular"
      ]
    }
  }
}
```

---

## 6. Procedimiento de importación

### Paso 1: Preparar datos
1. Copiar archivos JSON/XLSX a `docs/datos-para-importar/`
2. Validar con `npm run validate:import` (si existe el script)

### Paso 2: Importar (modo dry-run)
```bash
curl -X POST http://localhost:3000/api/v1/admin/catalog/import \
  -H "Content-Type: application/json" \
  -H "Cookie: admin-session=TOKEN" \
  -d @docs/datos-para-importar/catalogo-comercial.json
```

Resultado esperado: informe sin modificaciones

### Paso 3: Importar real
```bash
curl -X POST http://localhost:3000/api/v1/admin/catalog/import \
  -H "Content-Type: application/json" \
  -H "Cookie: admin-session=TOKEN" \
  -d '{"dryRun": false}' @docs/datos-para-importar/catalogo-comercial.json
```

---

## 7. Referencias de categorías y familias existentes

### Categorías publicadas
| ID | Slug | Nombre |
|--|--|--|
| `cat_tarimas` | tarimas | Tarimas |
| `cat_revestimientos` | revestimientos | Revestimientos |
| `cat_pergolas` | pergolas | Pérgolas |
| `cat_vallas` | vallas-y-cerramientos | Vallas y cerramientos |
| `cat_celosias` | celosias | Celosías |
| `cat_casetas` | casetas-de-jardin | Casetas de jardín |
| `cat_entramado` | entramado-ligero | Entramado ligero |

### Familias existentes en Tarimas
- `fam_tarimas_naturales` — Madera natural
- `fam_tarimas_modificadas` — Madera modificada
- `fam_tarimas_bamboo` — Bambú

---

## 8. Validación de seguridad

**Antes de importar verificar que:**
- [ ] No hay costes de compra en datos públicos
- [ ] No hay márgenes comerciales expuestos
- [ ] No hay referencias de proveedores privadas
- [ ] Los precios indicativos están marcados correctamente
- [ ] No hay notas administrativas visibles

**El sistema filtra automáticamente:**
- Campos `internal.*` (costes, proveedor)
- Variantes no publicadas
- Productos en estado "draft"

---

## 9. Respaldo de datos

**Ubicación de backups automáticos:**
```
data/backups/
├── backup_2026-12-03_11-00.json
├── backup_2026-12-03_12-00.json
└── ...
```

**Para restaurar:**
```bash
cp data/backups/backup_2026-12-03_11-00.json data/content/products.json
```

---

## Próximas importaciones programadas

> Actualizar esta sección tras cada importación real

| Fecha | Tipo | Fuente | Estado |
|---|---|---|---|
| Pendiente | Catálogo Tarimas | JSON maestro | ⏳ Esperando datos |
| Pendiente | Revestimientos | JSON maestro | ⏳ Esperando datos |
| Pendiente | Proyectos | Fotos + JSON | ⏳ Esperando documentación |
| Pendiente | Servicios | JSON + imágenes | ⏳ Esperando especificaciones |

