# WOOD ORIGEN — Arquitectura Comercial

**Versión:** 1.0  
**Fecha:** 3 de diciembre de 2026  
**Propósito:** Definir la experiencia comercial, estructura de familias y flujos de usuario

---

## 1. Visión comercial

WOOD ORIGEN ofrece:

1. **Suministro:** Venta de materiales en madera (tarimas, revestimientos, pérgolas, etc.)
2. **Instalación:** Montaje y construcción a medida
3. **Reparación & Mantenimiento:** Restauración y cuidado de madera existente
4. **Asesoramiento:** Consultoría en materiales, diseño y especificaciones

La web es la puerta de entrada para **descubrir soluciones, explorar materiales, configurar proyectos y solicitar presupuestos**.

---

## 2. Familias de productos

Organizadas por caso de uso del cliente.

### Tarimas (Decking)

**Descripción:** Maderas para suelo exterior (terrazas, piscinas, caminerías).

**Categorías internas:**
- Madera natural (Iroko, Garapa, Ipé, Cumarú, Castaño, Pino autoclave)
- Madera modificada (Pino termotratado)
- Bambú (Bambú técnico)
- Composite (Composite encapsulado)

**Atributos diferenciadores:**
- Tono (Claro, Medio, Oscuro)
- Mantenimiento (Nulo, Bajo, Medio, Alto)
- Uso (Residencial, Alto tránsito, Comercial)
- Largos disponibles (2.00m–4.00m)

**Experiencia esperada:**
1. Selector de familia (filtro rápido)
2. Filtros combinables por atributo
3. Búsqueda por nombre
4. Galería de colores/acabados
5. Especificaciones técnicas (escuadría, origen)
6. Accesorios compatibles (tornillería, acabados)
7. Calculadora de superficie
8. CTA: "Solicitar presupuesto" o "Pedir muestra"

---

### Revestimientos

**Descripción:** Maderas para fachadas, muros exteriores y cerramientos.

**Categorías internas:**
- Revestimientos verticales
- Revestimientos horizontales
- Maderas para muros

**Atributos:** Especie, tono, acabado, perfil, dimensiones.

**Especial:** Galería de aplicaciones mostrando instalaciones en contexto.

---

### Pérgolas

**Descripción:** Estructuras semitransparentes para sombra y diseño.

**Tipos:**
- Autoportantes (independientes)
- Adosadas (ancladas a muro)
- Modulares (escalables)

**Atributos:** Tipo, medidas, acabado, configuración.

**Especial:** Configurador visual o herramienta de cálculo de dimensiones.

---

### Vallas y cerramientos

**Descripción:** Privacidad, delimitación, seguridad.

**Tipos:**
- Vallas tradicionales (tablones verticales)
- Vallas mixtas (madera + acero)
- Cerramientos de piscina

**Especial:** Galería antes/después de instalaciones.

---

### Celosías

**Descripción:** Paneles reticulados decorativos.

**Tipos:** Patrones geométricos, densidades variables.

**Especial:** Muestras de patrones y efectos de luz.

---

### Casetas de jardín

**Descripción:** Estructuras de almacenamiento y habitables.

**Tipos:** Cobertizos, casetas pequeñas, estructuras modulares.

**Especial:** Galería de proyectos realizados, configurador.

---

### Entramado ligero

**Descripción:** Muros, forjados y cubiertas constructivas.

**Tipos:** Muros de madera, sistemas prefabricados.

**Especial:** Fichas técnicas detalladas, cálculos de resistencia.

---

### Mantenimiento

**Descripción:** Servicios de reparación, restauración y cuidado.

**Servicios:**
- Limpiezas y protecciones
- Restauración de madera
- Sustitución de piezas
- Reparación de estructuras
- Asesoramiento personalizado

**Experiencia especial:**
- Descritor de necesidad (formulario)
- Galería de antes/después
- Solicitud de valoración
- Horario de atención

---

## 3. Flujo de usuario

### Descubrimiento

```
Inicio → Explorar soluciones → Listar familias → Seleccionar familia
```

**Componentes clave:**
- Hero prominente en inicio
- Tarjetas de familias en grid
- Navegación clara en cabecera (megamenú)

### Exploración de categoría

```
Familia → Filtros & búsqueda → Listado de productos → Ver detalles
```

**Componentes clave:**
- Hero/intro de familia
- Filtros dinámicos (facetados)
- Contador de resultados
- Componentes de producto en grid
- Galería de imágenes para cada producto

### Decisión de compra

```
Ficha de producto → Comparar atributos → Calculadora → Solicitar presupuesto
```

**Componentes clave:**
- Imagen grande (galería)
- Selector de variantes
- Especificaciones técnicas
- Comparación con similares
- CTA principal: "Solicitar presupuesto"
- CTA secundaria: "Pedir muestra"
- Contacto de asesor

### Solicitud de presupuesto

```
CTA Presupuesto → Formulario → Confirmación → Backend (Mi Taller)
```

**Datos capturados:**
- Cliente (nombre, email, teléfono)
- Producto seleccionado
- Variante, dimensión, cantidad
- Notas especiales
- Envío a: `/admin` → Mi Taller

---

## 4. Estructura de datos comercial

### Producto

```json
{
  "id": "iroko",
  "name": "Iroko",
  "family": "tarimas",
  "category": "tarimas-madera-natural",
  "published": true,
  "shortDescription": "Madera africana estable y duradera...",
  "longDescription": "...",
  "image": "/images/products/tarimas/iroko.jpg",
  "variants": [
    {
      "id": "iroko-natural",
      "name": "Natural",
      "tone": "Claro",
      "maintenance": "Bajo",
      "usage": "Residencial",
      "image": "...",
      "specifications": {
        "width": "145mm",
        "depth": "21mm",
        "origin": "Verificado"
      },
      "availableLengths": ["2.10m", "2.70m", "3.60m"]
    }
  ],
  "accessories": ["tornilleria-inox", "protector-uv"],
  "relatedProducts": ["cumaru", "garapa"]
}
```

### Categoría

```json
{
  "id": "tarimas",
  "name": "Tarimas",
  "slug": "tarimas",
  "description": "Madera natural, tratada y composite...",
  "subcategories": [
    {
      "id": "tarimas-madera-natural",
      "name": "Madera natural",
      "slug": "tarimas-madera-natural"
    }
  ]
}
```

---

## 5. Atributos y filtros

### Por familia

**Tarimas:**
- Tono: Claro, Medio, Oscuro
- Mantenimiento: Nulo, Bajo, Medio, Alto
- Uso: Residencial, Alto tránsito, Comercial
- Especie: (derivada de productos)

**Revestimientos:**
- Perfil: Liso, Ranurado, Ondulado
- Tono: (derivada)
- Medidas estándar: (derivada)

**Pérgolas:**
- Tipo: Autoportante, Adosada, Modular
- Acabado: Natural, Pintada, Protegida

---

## 6. Herramientas y calculadores

### Calculadora de superficie

Ubicación: Ficha de producto (tarimas, revestimientos)

```
Superficie (m²) × (1 + Ajuste por cortes %)
= Material necesario
```

**Propósito:** Ayudar al cliente a estimar cantidad sin cálculos manuales.

### Configurador de pérgola

Ubicación: Ficha de pérgola (futuro)

Permitir:
- Seleccionar tipo (autoportante, adosada, modular)
- Ingresar medidas (ancho, largo, alto)
- Vista previa en 2D/3D
- Cálculo de materiales aproximado
- Exportar/descargar especificación

---

## 7. Solicitud de presupuesto

### Flujo

```
1. Cliente selecciona producto + variante + cantidad
2. Click en "Solicitar presupuesto"
3. Modal/página con formulario:
   - Datos de contacto (nombre, email, teléfono)
   - Empresa (opcional)
   - Proyecto (descripción, ubicación)
   - Envío deseado (tipo, dirección)
4. Backend registra solicitud → Mi Taller
5. Admin recibe notificación
6. Admin crea presupuesto en Mi Taller
7. Cliente recibe email con presupuesto
```

### Datos enviados

```json
{
  "clientName": "...",
  "clientEmail": "...",
  "clientPhone": "...",
  "clientCompany": "...",
  "productId": "iroko",
  "variantId": "iroko-natural",
  "length": "2.70m",
  "quantity": 25,
  "squareMeters": 100,
  "projectDescription": "Terraza nueva, medidas aproximadas...",
  "projectLocation": "Barcelona",
  "desiredDeliveryType": "suministro" | "instalacion" | "asesoria",
  "notes": "..."
}
```

---

## 8. Requerimientos de acceso a datos

### Público (Catálogo comercial)

✅ **Permitido:**
- Nombre, descripción, imagen
- Categoría, familia, variantes
- Atributos (tono, mantenimiento, uso)
- Especificaciones técnicas (dimensiones, origen)
- Largos disponibles
- Accesorios relacionados
- Productos relacionados

❌ **NO permitido:**
- Costes de compra (costo del proveedor)
- Márgenes internos
- Notas privadas
- Datos de proveedores (excepto "verificado")
- Información de clientes
- Presupuestos

**Responsable:** Proyección explícita `public-catalog.ts`

### Privado (Mi Taller / Admin)

✅ **Permitido:**
- Acceso completo a producto (incluyendo costes)
- Clientes, proyectos, presupuestos
- Movimientos de pago
- Historial de solicitudes
- Configuración comercial

**Autenticación:** Requerida (JWT o sesión)

---

## 9. SEO y estructura

### URLs amigables

```
Inicio:        /
Categorías:    /categorias
Familia:       /categorias/tarimas
Subfamilia:    /categorias/tarimas/tarimas-madera-natural
Producto:      /productos/iroko
Servicios:     /servicios
Mantenimiento: /mantenimiento
Contacto:      /contacto
FAQ:           /preguntas-frecuentes
Sobre:         /p/sobre-nosotros
```

### Metadatos

**Por página:**
- `<title>`: Descriptivo (ej: "Tarimas de madera natural | Wood Origen")
- `<meta name="description">`: 150 caracteres
- `<meta name="keywords">`: Relevantes para familia
- `<meta property="og:image">`: Imagen representativa

**Por producto:**
- Título: "[Nombre] · [Familia] · Wood Origen"
- Descripción: 2 líneas en texto plano
- Imagen: Fotografía del producto o conceptual

---

## 10. Capacidad de decisión de diseño

Dentro de esta arquitectura, puedo:

✅ **Decisiones autónomas:**
- Cambiar layout, composición, espaciados
- Mejorar jerarquía tipográfica
- Optimizar responsive design
- Reordenar secciones
- Ajustar animaciones y transiciones
- Implementar mejoras de accesibilidad
- Cambiar tonalidad visual manteniendo paleta

❌ **Decisiones que requieren consulta:**
- Agregar nuevas familias de productos
- Cambiar estructura de datos
- Modificar flujo de presupuesto
- Cambiar precios o márgenes
- Alterar políticas de privacidad
- Cambiar tecnología de persistencia

---

## 11. Próximas familias a implementar

1. **Revestimientos** (similar a Tarimas)
2. **Pérgolas** (con configurador)
3. **Vallas y celosías** (con galería antes/después)
4. **Casetas** (con catálogo de modelos)
5. **Entramado ligero** (con fichas técnicas)
6. **Mantenimiento** (con formulario de solicitud)

---

**Responsable:** Director de Diseño Digital  
**Última actualización:** 3 de diciembre de 2026
