# WOOD ORIGEN — Sistema de Diseño

**Versión:** 1.0  
**Fecha:** 3 de diciembre de 2026  
**Propósito:** Definir componentes, patrones y estándares de interfaz reutilizables

---

## 1. Propósito del sistema

El sistema de diseño es nuestro kit de construcción reutilizable. Permite:
- **Consistencia visual** en todas las páginas
- **Desarrollo rápido** sin reinventar componentes
- **Mantenimiento simplificado** cuando hay cambios de marca
- **Colaboración clara** entre diseño e ingeniería

---

## 2. Arquitectura de componentes

### Capas de componentes

```
┌─────────────────────────────────────────┐
│  Componentes comerciales                │
│  (Catálogo, Producto, Presupuesto)     │
├─────────────────────────────────────────┤
│  Componentes compuestos (Composed)      │
│  (Card, Gallery, Modal, Tabs)           │
├─────────────────────────────────────────┤
│  Componentes primitivos (Primitives)    │
│  (Button, Input, Label, Icon)           │
├─────────────────────────────────────────┤
│  Tokens CSS (Variables)                 │
│  (Colores, tipografía, espacios)        │
└─────────────────────────────────────────┘
```

### Ubicación en proyecto

```
src/
├── ui/
│   ├── theme/
│   │   ├── primitives.css      (Tokens de color, espacios)
│   │   ├── semantic.css        (Mapeo de tokens a semánticos)
│   │   └── variables.css       (Variables CSS globales)
│   ├── primitives/             (Botones, inputs, iconos)
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── Icon.tsx
│   └── composed/               (Componentes reutilizables)
│       ├── Card.tsx
│       ├── Gallery.tsx
│       ├── Modal.tsx
│       └── Tabs.tsx
├── features/
│   ├── site/                   (Comercial público)
│   │   ├── ProductListing.tsx
│   │   ├── ProductPanel.tsx
│   │   └── ProductDetail.tsx
│   └── admin/                  (Administrador privado)
│       └── ...
```

---

## 3. Tokens CSS

### Colores primitivos

Definidos en `src/ui/theme/primitives.css`:

```css
--p-forest-500: #414125;    /* Oliva */
--p-cream-100:  #FAF6EE;    /* Crema */
--p-wood-500:   #D9BC99;    /* Madera */
--p-gray-600:   #666666;    /* Gris texto */
--p-gray-200:   #EEEEEE;    /* Gris claro */
--p-white-000:  #FFFFFF;    /* Blanco */
```

### Tokens semánticos

Definidos en `src/ui/theme/semantic.css`:

```css
--s-bg-primary:      var(--p-cream-100);    /* Fondo principal */
--s-bg-secondary:    var(--p-white-000);    /* Fondo alterno */
--s-bg-accent:       var(--p-forest-500);   /* Fondo de acento */

--s-text-primary:    var(--p-forest-500);   /* Texto oscuro */
--s-text-secondary:  var(--p-gray-600);     /* Texto gris */
--s-text-inverse:    var(--p-cream-100);    /* Texto claro */

--s-border-subtle:   var(--p-gray-200);     /* Borde claro */
--s-border-active:   var(--p-wood-500);     /* Borde madera */

--s-cta-bg:          var(--p-forest-500);   /* CTA fondo */
--s-cta-text:        var(--p-cream-100);    /* CTA texto */
--s-cta-hover:       #2d2d1d;                /* Oliva más oscuro */
```

### Espaciado

```css
--space-2:   2px;
--space-4:   4px;
--space-8:   8px;
--space-16:  16px;
--space-24:  24px;
--space-32:  32px;
--space-48:  48px;
--space-64:  64px;
```

**Regla:** Usar siempre estos tokens. Nunca hardcodear valores como `margin: 20px` o `color: #333`.

---

## 4. Componentes primitivos

Componentes atómicos sin lógica de negocio.

### Button

```tsx
<Button variant="primary" size="md" disabled={false}>
  Solicitar presupuesto
</Button>
```

**Props:**
- `variant`: "primary" | "secondary" | "tertiary"
- `size`: "sm" | "md" | "lg"
- `disabled`: boolean
- `onClick`: function

**Estilos:**
- Primary: Fondo Oliva, texto Crema
- Secondary: Borde Oliva, fondo transparente
- Tertiary: Sin borde, solo texto
- Hover: Oscurecer 10% o elevar sombra

---

### Input

```tsx
<Input 
  type="text" 
  label="Email" 
  placeholder="tu@email.com"
  error="Formato inválido"
/>
```

**Props:**
- `type`: "text" | "email" | "number" | "search"
- `label`: string
- `placeholder`: string
- `error`: string (opcional)
- `disabled`: boolean

**Estilos:**
- Borde: 1px Gris claro
- Focus: Borde Madera, sombra sutil
- Error: Borde rojo, texto de error bajo campo

---

### Icon

```tsx
<Icon name="arrow-right" size="24" color="forest" />
```

**Props:**
- `name`: string (nombre del icono SVG)
- `size`: "16" | "24" | "32" | "48"
- `color`: "forest" | "wood" | "gray" | "white"

**Ubicación:** `src/ui/icons/` (archivos SVG)

---

## 5. Componentes compuestos

Componentes reutilizables que combinan primitivos y lógica de presentación.

### Card

```tsx
<Card>
  <Card.Image src="..." alt="..." />
  <Card.Body>
    <Card.Title>Título</Card.Title>
    <Card.Description>Descripción</Card.Description>
    <Card.Footer>
      <Button>Acción</Button>
    </Card.Footer>
  </Card.Body>
</Card>
```

**Estructura:**
- Card (contenedor)
  - Card.Image (opcional)
  - Card.Body (contenido)
    - Card.Title (h3)
    - Card.Description (p)
    - Card.Footer (acciones)

**Estilos:**
- Fondo Blanco o Crema
- Borde 1px Gris claro
- Sombra 0 2px 8px rgba(65,65,37,0.08)
- Padding 24–32px
- Redondeado 4–8px

---

### Gallery

```tsx
<Gallery>
  <Gallery.Viewport src="main-image.jpg" alt="..." />
  <Gallery.Thumbnails>
    <Gallery.Thumbnail src="thumb-1.jpg" alt="..." />
    <Gallery.Thumbnail src="thumb-2.jpg" alt="..." />
  </Gallery.Thumbnails>
</Gallery>
```

**Funcionalidad:**
- Viewport principal con imagen grande
- Thumbnails intercambiables
- Click en thumbnail cambia viewport
- Keyboard navigation (flechas)
- Responsive: thumbnails bajo imagen en móvil

---

### Modal

```tsx
<Modal isOpen={true} onClose={() => {}}>
  <Modal.Header>Título</Modal.Header>
  <Modal.Body>Contenido</Modal.Body>
  <Modal.Footer>
    <Button variant="secondary">Cancelar</Button>
    <Button variant="primary">Confirmar</Button>
  </Modal.Footer>
</Modal>
```

**Funcionalidad:**
- Overlay semi-transparente
- Cerrar con X, ESC o clic fuera
- Focus trap dentro del modal
- Responsive: full-width en móvil

---

### Tabs

```tsx
<Tabs defaultValue="especificaciones">
  <Tabs.List>
    <Tabs.Trigger value="especificaciones">Especificaciones</Tabs.Trigger>
    <Tabs.Trigger value="aplicaciones">Aplicaciones</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="especificaciones">...</Tabs.Content>
  <Tabs.Content value="aplicaciones">...</Tabs.Content>
</Tabs>
```

**Funcionalidad:**
- Cambio de contenido sin página completa
- Trigger activo destacado (Oliva)
- Accesible (ARIA roles)

---

## 6. Componentes comerciales

Componentes específicos del dominio WOOD ORIGEN.

### ProductCard

Muestra un producto en listado.

```tsx
<ProductCard
  id="iroko"
  name="Iroko"
  family="Madera natural"
  image="..."
  description="Madera africana estable y duradera..."
  tags={["Claro", "Bajo mantenimiento"]}
  onViewDetails={() => {}}
  onRequestQuote={() => {}}
/>
```

---

### ProductPanel

Panel derecho de ficha de producto (selector de variantes, CTA).

```tsx
<ProductPanel
  productId="iroko"
  variants={[...]}
  lengths={["2.10 m", "2.70 m", "3.60 m"]}
  onSelectVariant={() => {}}
  onRequestQuote={() => {}}
  onRequestSample={() => {}}
/>
```

---

### ProductListing

Listado de productos con filtros.

```tsx
<ProductListing
  family="Tarimas"
  products={[...]}
  filters={[...]}
  sortBy="relevance"
  onFilterChange={() => {}}
  onSortChange={() => {}}
/>
```

**Funcionalidad:**
- Filtros dinámicos por atributos
- Búsqueda de texto
- Ordenación (relevancia, nombre, precio)
- Contador de resultados
- Grid responsive

---

## 7. Patrones de interacción

### Filtros

**Comportamiento:**
- Click: Alternar checkbox
- Cambio de filtro: Actualizar listado en tiempo real
- Contador: Mostrar cantidad de productos por filtro
- Limpiar: Botón "Limpiar filtros" resetea todo

**Accesibilidad:**
- Checkboxes con labels clickeables
- Keyboard navigation (Tab, Space, Enter)
- Status de filtros en URL (query params)

### Búsqueda

**Comportamiento:**
- Input busca en nombre y descripción
- Cambio de texto: Debounce 300ms
- Limpiar icono cuando hay texto
- Sugerencias en tiempo real (opcional)

### Selector de variantes

**Comportamiento:**
- Botones de tono/acabado como píldoras
- Click: Seleccionar y actualizar especificaciones
- Especificaciones dinámicas en panel de atributos
- Imagen cambia si hay foto para variante

---

## 8. Validación y error handling

### Estados de formulario

```tsx
<Input
  status="success" | "error" | "warning"
  message="Texto de validación"
/>
```

**Estados:**
- **default:** Sin mensaje
- **success:** Icono ✓, texto verde (si aplica)
- **error:** Borde rojo, texto de error
- **warning:** Borde naranja, texto de advertencia

### Mensajes de error

- Específicos: "El email no es válido" (no "Error")
- Ubicados: Debajo del campo que falla
- Accesibles: `aria-describedby` al input

---

## 9. Performance y optimizaciones

### Imágenes

- Usar Next.js Image para lazy-loading automático
- Sizes responsivos: `sizes="(max-width: 768px) 100vw, 50vw"`
- Format WebP con fallback
- Alt text descriptivo (nunca vacío)

### CSS

- Usar CSS Modules para scoping
- Variables CSS para temas
- Media queries mobile-first
- Evitar nesting profundo (máximo 3 niveles)

### Componentes

- Memoizar componentes si re-renderizan frecuentemente
- Code splitting: Lazy load modales, tabs
- State management: Usar Context solo para datos compartidos

---

## 10. Checklist de componentes nuevos

Antes de crear un componente reutilizable:

- [ ] ¿Se usará más de una vez?
- [ ] ¿Tiene variantes (tamaño, color, estado)?
- [ ] ¿Funciona responsive?
- [ ] ¿Es accesible (ARIA, keyboard nav)?
- [ ] ¿Usa tokens CSS (no valores hardcoded)?
- [ ] ¿Tiene props claras y documentadas?
- [ ] ¿Tiene stories en Storybook (si existe)?
- [ ] ¿Está testeado?

Si responde sí a más de 2 preguntas, es candidato a componente.

---

## 11. Próximas fases

- [ ] Implementar Storybook para catálogo visual
- [ ] Agregar componentes de animación (transiciones)
- [ ] Crear temas alternativos (modo oscuro)
- [ ] Mejorar sistema de iconografía
- [ ] Documentar patrones de microinteracciones

---

**Responsable:** Director de Diseño Digital  
**Última actualización:** 3 de diciembre de 2026
