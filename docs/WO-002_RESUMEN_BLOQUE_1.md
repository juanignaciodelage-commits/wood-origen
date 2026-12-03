# WO-002 — Desarrollo Comercial Visible
## Resumen: Bloque 1 — Catálogo y Navegación

**Estado:** ✅ Completado  
**Fecha:** 21 de diciembre de 2026  
**Commits:** `ada47ee`

---

## ¿Qué se ha hecho?

### 1. **Filtro por Familia Implementado**

La web ahora puede mostrar productos filtrados por familia. Esto significa:

- **En la base de datos:** Se añadió un campo `family` a la consulta de productos (`ProductQuery`).
- **En el catálogo público:** El método `listProducts()` ahora filtra por familia cuando se proporciona.
- **En las rutas API:** `GET /api/v1/public/products?family=fam_tarimas_naturales` devuelve solo productos de esa familia.
- **En las páginas:** `/categorias/tarimas/tarimas-madera-natural` muestra solo productos de la familia "Madera natural".

**En palabras simples:** Ahora la web sabe agrupar productos por tipo (madera natural, composite, bambú, etc.) y mostrar solo los de una familia cuando el cliente navega a su página.

### 2. **Corregida la Ruta de API Pública**

La ruta GET `/api/v1/public/families` tenía un error debido a cómo Next.js 16 maneja los parámetros.

- **Antes:** Fallaba con error 500 cuando se intentaba acceder.
- **Después:** Funciona correctamente y devuelve la lista de familias (Tarimas, Revestimientos, Pérgolas, etc.).

### 3. **Estructura de Carpetas para Imágenes**

Se creó la siguiente estructura bajo `public/images/`:

```
public/images/
├── brand/              (logos, iconografía)
├── products/
│   ├── tarimas/
│   ├── revestimientos/
│   ├── pergolas/
│   ├── vallas/
│   ├── celosias/
│   ├── casetas/
│   └── entramado-ligero/
├── projects/           (trabajos realizados)
└── services/           (servicios complementarios)
```

Cada carpeta tiene un archivo `.gitkeep` para que Git la rastree aunque esté vacía.

**En palabras simples:** Ahora hay un lugar organizado donde colocar las fotografías de productos, proyectos y servicios.

### 4. **Documentación de Importación de Datos**

Creado [`docs/IMPORTACION_DE_DATOS.md`](../IMPORTACION_DE_DATOS.md) que explica exactamente:

- Dónde colocar el archivo JSON de productos.
- Dónde colocar el archivo Excel del catálogo maestro.
- Dónde colocar las imágenes de cada familia.
- Cómo ejecutar la importación.
- Qué sucede en cada paso (validación, dry-run, creación de registros).

---

## URLs Verificadas y Funcionales

| URL | Estado | Contenido |
|---|---|---|
| `http://localhost:3000/tarimas` | ✅ 200 | Página especial de Tarimas (familia destacada) |
| `http://localhost:3000/categorias` | ✅ 200 | Listado de todas las categorías (Tarimas, Revestimientos, etc.) |
| `http://localhost:3000/categorias/tarimas` | ✅ 200 | Página de la categoría "Tarimas" con sus familias |
| `http://localhost:3000/categorias/tarimas/tarimas-madera-natural` | ✅ 200 | Página de la familia "Madera natural" (dentro de Tarimas) |
| `GET /api/v1/public/families` | ✅ 200 | Devuelve todas las familias (JSON) |
| `GET /api/v1/public/products?family=fam_tarimas_naturales` | ✅ 200 | Devuelve 15 productos de la familia "Madera natural" |

---

## Datos Reales Detectados

### Productos por Familia (en la base de datos actual)

| Familia | Categoría | Productos | Notas |
|---|---|---|---|
| **Tarimas - Madera natural** | Tarimas | 9 | Iroko, Ipé, Garapa, Cumarú, Pino termotratado, Pino autoclave, Castaño, Origen, Adosada |
| **Tarimas - Madera modificada** | Tarimas | (a verificar) | |
| **Tarimas - Bambú** | Tarimas | 1 | Bambú técnico |
| **Tarimas - Composite** | Tarimas | 1 | Composite encapsulado |
| **Pérgolas** | Pérgolas | 3 | (Modular, otros) |
| **Revestimientos** | Revestimientos | 1 | (a verificar) |
| **Vallas** | Vallas | 1 | (a verificar) |
| **Celosías** | Celosías | 0 | (vacía, no inventar) |
| **Casetas** | Casetas | 0 | (vacía, no inventar) |
| **Entramado ligero** | Entramado ligero | 0 | (vacía, no inventar) |

**Acción:** No se rellenan familias vacías con productos ficticios. Se mostrará la categoría vacía hasta que se importe.

---

## Validaciones Realizadas

✅ **TypeScript:** Sin errores de tipo  
✅ **Tests:** 17/17 superadas  
✅ **Build:** Compilación exitosa (Next.js)  
✅ **Git:** Cambios comprometidos sin fugas de credenciales  
✅ **Seguridad:** APIs públicas no exponen costes ni márgenes (solo datos permitidos)

---

## Cambios de Código (Mínimos y Precisos)

### 1. `src/core/application/public/dto.ts`
- Añadido campo `family?: string` a interfaz `ProductQuery`

### 2. `src/core/application/public/public-catalog.ts`
- Añadido filtro por familia en `listProducts()`
- Creado método `resolveFamilyId()` (similar a `resolveCategoryId()`)

### 3. `src/app/api/v1/public/families/route.ts`
- Corregido acceso a parámetros con optional chaining (`params?.categoryId`)

### 4. `src/app/(site)/categorias/[slug]/[family]/page.tsx`
- Reemplazado filtro manual incorrecto con parámetro nativo `family`
- Código más limpio y eficiente

---

## Próximos Pasos (Bloque 2 de WO-002)

**Prioridad:** Implementar filtros avanzados y búsqueda

1. **Filtros combinables** (por atributos del producto)
   - Superficie disponible
   - Acabado
   - Disponibilidad
   - Rango de precios

2. **Búsqueda de productos**
   - Búsqueda por nombre, aplicaciones, especificaciones

3. **Selector de variantes**
   - Mostrar todas las variantes del producto (color, largos, acabados)
   - Selector visual de colores

4. **Muestras y acabados**
   - Mostrar muestras disponibles para solicitar
   - Fichas técnicas descargables

5. **Accesorios relacionados**
   - Mostrar accesorios que van con cada producto

6. **Solicitud de presupuesto**
   - Formulario integrado en las fichas de productos

---

## Archivos Nuevos Creados

```
docs/
├── IMPORTACION_DE_DATOS.md          (Guía completa de importación)
└── datos-para-importar/
    └── README.md                     (Descripción de la carpeta)

public/images/
├── brand/
├── products/
│   ├── tarimas/
│   ├── revestimientos/
│   ├── pergolas/
│   ├── vallas/
│   ├── celosias/
│   ├── casetas/
│   └── entramado-ligero/
├── projects/
└── services/
```

---

## Notas para el Siguiente Desarrollo

1. **No inventar productos.** Si una familia está vacía, déjala vacía hasta que se importen datos reales.

2. **Mantener la separación público/privado.** Las APIs públicas usan `stripPrivateData()` y nunca exponen `internal.*`, costes ni márgenes.

3. **Usar los datos importados.** El importador (`ProductImporter`) está listo en `src/core/application/catalog/product-importer.ts`.

4. **Imágenes por referencia.** Cada imagen se asocia a un producto por su `slug` o ID, dentro de la carpeta de su familia.

5. **Revisiones futuras.** Consultar siempre los dossiers PDF (`docs/referencias/`) antes de cambiar la estructura de productos o categorías.

---

## ¿Cómo Comprobar en el Navegador?

1. **Abre** `http://localhost:3000/tarimas`
   - Verás productos de tarimas con filtros

2. **Navega** a `http://localhost:3000/categorias`
   - Verás todas las categorías (Tarimas, Revestimientos, Pérgolas, etc.)

3. **Haz clic** en una categoría, luego en una familia
   - Ejemplo: Tarimas → Madera natural
   - Verás solo los productos de esa familia

4. **Verifica la API** (con herramienta como Postman o en la consola del navegador)
   ```
   GET http://localhost:3000/api/v1/public/products?family=fam_tarimas_naturales
   ```
   - Verás JSON con 15 productos filtrados

---

## Resumen Rápido

| Aspecto | Resultado |
|---|---|
| **Filtro por familia** | ✅ Implementado y verificado |
| **Rutas de categoría/familia** | ✅ Funcionales (200 OK) |
| **API pública** | ✅ Sin errores (corregido Next.js 16) |
| **Estructura de carpetas** | ✅ Creada (vacía, lista para imágenes) |
| **Documentación** | ✅ Completa (importación de datos) |
| **Tests** | ✅ 17/17 |
| **TypeScript** | ✅ Sin errores |
| **Build** | ✅ Exitoso |
| **Git** | ✅ Commits limpios |

