# WOOD ORIGEN — Estándares de Calidad

**Versión:** 1.0  
**Fecha:** 3 de diciembre de 2026  
**Propósito:** Definir criterios de excelencia visual, técnica y comercial

---

## 1. Excelencia visual

### Cabecera y navegación

✅ **Estándar:**
- Logo visible, correcto tamaño (200–240px desktop, 160px móvil)
- Navegación clara (Soluciones, Servicios, Mantenimiento, Proyectos)
- CTA "Solicitar presupuesto" prominente
- Megamenú en "Soluciones" muestra familias y subfamilias
- Responsive: Menú hamburguesa en móvil < 768px
- Color: Oliva #414125 con texto Crema

❌ **Evitar:**
- Logo redimensionado o deformado
- Texto de navegación comprimido
- CTA poco visible o etiqueta genérica
- Menú sin jerarquía visual

### Página de inicio

✅ **Estándar:**
- Hero: Imagen grande + texto + 2 CTAs (Explorar, Contacto)
- Proceso de trabajo: 4 pasos claros (Asesoramiento, Suministro, Instalación, Mantenimiento)
- Catálogo de familias: Grid 2–3 columnas (desktop), 1 móvil
- Cada familia con imagen, nombre, descripción y CTA
- Sección de mantenimiento destacada
- Contacto de pie de página

❌ **Evitar:**
- Demasiadas secciones sin propósito claro
- Imágenes pequeñas que no se ven
- Texto genérico sin personalidad
- Falta de llamadas a acción claras

### Página de familia

✅ **Estándar:**
- Hero/intro con imagen y descripción
- Filtros dinámicos por atributo
- Búsqueda de texto
- Contador de resultados
- Listado en grid (2–3 columnas desktop, 1 móvil)
- Tarjeta de producto: Imagen, nombre, descripción, variantes, CTA
- Footer con CTA de contacto

❌ **Evitar:**
- Filtros sin etiquetas claras
- Búsqueda que no funciona
- Productos sin imagen
- Listado sin paginación ni contador

### Ficha de producto

✅ **Estándar:**
- Galería grande a la izquierda (desktop), arriba (móvil)
- Panel derecho: Selector de variantes, especificaciones, calculadora, CTAs
- Descripción y aplicaciones
- Especificaciones técnicas
- Accesorios relacionados
- Productos similares
- Responsive: Stacked en móvil

❌ **Evitar:**
- Imagen pequeña
- Selector de variantes confuso
- Especificaciones incompletas
- Sin CTAs claras

---

## 2. Excelencia de responsive design

### Desktop (1024px+)

- [ ] Cabecera: Logo + navegación horizontal + CTA
- [ ] Contenido: 2–3 columnas si aplica
- [ ] Imágenes: Escala completa
- [ ] Tipografía: Escala máxima
- [ ] Espacios: 48–64px entre bloques
- [ ] Sin scroll horizontal

### Tablet (768–1023px)

- [ ] Cabecera: Ajustada, posible hamburguesa
- [ ] Grid: 2 columnas
- [ ] Imágenes: Escala media
- [ ] Espacios: 32–48px entre bloques
- [ ] Focus visible en interactivos

### Móvil (< 768px)

- [ ] Cabecera: Logo + hamburguesa + CTA (en línea o en móvil)
- [ ] Grid: 1 columna
- [ ] Imágenes: Full-width con padding horizontal
- [ ] Tipografía: 10–15% más pequeña
- [ ] Espacios: 16–24px entre bloques
- [ ] Botones: Mínimo 44×44px (toque)
- [ ] Sin zoom necesario para leer

### Testing checklist

- [ ] Verificado en Chrome, Firefox, Safari
- [ ] Verificado en iPhone, Android
- [ ] Orientación landscape y portrait
- [ ] Touch: Botones respondedores
- [ ] Tipografía: Legible sin zoom

---

## 3. Excelencia de accesibilidad

### Colores y contraste

✅ **WCAG AA (mínimo):**
- Oliva #414125 sobre Crema #FAF6EE: 10.2:1 ✅
- Oliva #414125 sobre Blanco: 11:1 ✅
- Gris #666666 sobre Crema: 4.5:1 ✅

❌ **Evitar:**
- Madera #D9BC99 como texto pequeño sobre fondos claros
- Texto gris muy claro (< 4.5:1)
- Información transmitida solo por color

### Semántica HTML

✅ **Usar:**
- `<h1>` para título principal (1 por página)
- `<h2>`, `<h3>`, `<h4>` en jerarquía
- `<nav>` para navegación
- `<main>` para contenido principal
- `<article>` para contenido independiente
- `<button>` para acciones (no `<div onclick>`)
- `<a>` para navegación (no `<button>` para links)

❌ **Evitar:**
- Múltiples `<h1>` en página
- Saltos de niveles de heading (h1 → h3)
- Divs como botones

### Interactividad

✅ **Requerido:**
- Focus visible en botones, links, inputs (box-shadow o border)
- Keyboard navigation: Tab, Shift+Tab, Enter, Space, Flechas
- Labels asociados con inputs (`<label for="id">`)
- Atributos ARIA si es necesario (aria-label, aria-describedby)
- Estados comunicados (disabled, pressed, expanded)

❌ **Evitar:**
- Elementos que pierden focus
- Traps de keyboard (no poder salir de un componente)
- Inputs sin labels
- Iconos sin alt text

### Imágenes

✅ **Requerido:**
- Atributo `alt` descriptivo (nunca vacío)
- Descripciones que comunican propósito (ej: "Tarima de Iroko, tono natural")
- Imágenes conceptuales etiquetadas como tales

❌ **Evitar:**
- `alt=""` en imágenes importantes
- `alt="imagen"` o `alt="foto"` (genérico)
- Imágenes decorativas sin skip

---

## 4. Excelencia de performance

### Métricas objetivo

| Métrica | Objetivo | Herramienta |
|---------|----------|------------|
| LCP | < 2.5s | Lighthouse |
| FID | < 100ms | Lighthouse |
| CLS | < 0.1 | Lighthouse |
| FCP | < 1.8s | Lighthouse |

### Optimizaciones

✅ **Implementar:**
- Lazy-loading de imágenes (Next.js Image)
- WebP con fallback JPG
- Code splitting (lazy load modales, tabs)
- Minificación de CSS/JS
- Caché de navegador (1 año para assets)
- Compresión gzip/brotli

❌ **Evitar:**
- Imágenes sin optimizar
- Librerías innecesarias
- Scripts en head sin async/defer
- Redibujado excesivo (layout thrashing)

### Testing

- [ ] Lighthouse score: 90+ (Performance)
- [ ] Verificar en 3G (DevTools)
- [ ] Verificar en dispositivo real
- [ ] No detectar CLS en scrolling

---

## 5. Excelencia de contenido

### Texto

✅ **Estándar:**
- Lenguaje claro, conciso
- Párrafos cortos (3–4 líneas máximo)
- Descripciones que comunican beneficio
- Títulos con palabras clave
- Llamadas a acción específicas ("Solicitar presupuesto" vs "Enviar")

❌ **Evitar:**
- Jerga técnica sin explicación
- Párrafos densos
- Descripciones genéricas
- CTAs vagas

### Imágenes

✅ **Estándar:**
- Fotos reales de productos/proyectos
- Composición que muestra uso o contexto
- Iluminación cálida, natural
- Resolución mínima 1200×800px (desktop)
- Etiqueta clara de "Imagen conceptual" si no es real

❌ **Evitar:**
- Placeholders genéricos permanentes
- Imágenes pixeladas o de baja resolución
- Fotos de banco de imágenes (Unsplash genérico)
- Imágenes conceptuales presentadas como reales

### Especificaciones técnicas

✅ **Incluir:**
- Dimensiones (ancho × profundidad × largo)
- Material/origen
- Acabados disponibles
- Largos/medidas disponibles
- Rango de precios (si es público)

❌ **Evitar:**
- Especificaciones incompletas
- Términos técnicos sin definir
- Información contradictoria

---

## 6. Excelencia de seguridad

### Datos públicos

✅ **Permitido exponer:**
- Nombre, descripción, categoría
- Atributos (tono, mantenimiento, uso)
- Especificaciones técnicas
- Imágenes de productos

❌ **Nunca exponer:**
- Costes internos
- Márgenes
- Datos de clientes
- Presupuestos privados
- Notas administrativas
- Información de proveedores (excepto "verificado")

### APIs públicas

✅ **Implementar:**
- Rate limiting en endpoints públicos
- Validación de entrada (Zod)
- Autenticación para admin (JWT)
- CORS restrictivo
- HTTPS obligatorio

❌ **Evitar:**
- Exponer IDs internos innecesarios
- Devolver errores técnicos detallados
- Falta de autenticación en `/admin/*`

---

## 7. Excelencia de datos

### Integridad

✅ **Garantizar:**
- Sin duplicados de producto en listados
- Categorías ordenadas coherentemente
- Atributos consistentes entre variantes
- Imágenes vinculadas correctamente

❌ **Evitar:**
- Productos que aparecen en múltiples familias incorrectamente
- Atributos faltantes
- Imágenes rotas

### Consistencia

✅ **Estándar:**
- Nombres de producto: Title Case
- Descripciones: Texto completo, clara
- Atributos: Vocabulary controlado (ej: "Claro" no "claro" ni "CLARO")
- Largo: 2.10 m (no "2,10m" ni "2 10" ni "210cm")

---

## 8. Checklist de auditoría pre-publicación

Antes de publicar cualquier cambio:

### Visual
- [ ] Colores usan hexadecimales correctos
- [ ] Tipografía respeta h1–h3 en tamaños
- [ ] Contraste WCAG AA validado
- [ ] Logo sin rediseños, proporciones correctas
- [ ] Responsive funciona (desktop, tablet, móvil)
- [ ] Focus visible en interactivos
- [ ] No hay imágenes rotas
- [ ] Imágenes conceptuales etiquetadas

### Técnico
- [ ] No hay errores de TypeScript
- [ ] Tests pasan
- [ ] Build sin advertencias
- [ ] Ningún console.error en navegador
- [ ] Performance Lighthouse 90+

### Contenido
- [ ] Textos legibles, sin jerga innecesaria
- [ ] Especificaciones técnicas completas
- [ ] CTAs claras y específicas
- [ ] Alt text en todas las imágenes

### Seguridad
- [ ] No hay exposición de costes internos
- [ ] No hay datos de clientes públicamente
- [ ] API `/admin/*` requiere autenticación
- [ ] Validación de entrada en formularios

### Datos
- [ ] Sin duplicados de producto
- [ ] Atributos consistentes
- [ ] Categorías ordenadas lógicamente
- [ ] Imágenes vinculadas correctamente

---

## 9. Revisión visual periódica

Cada mes:
- [ ] Revisar página de inicio en navegador
- [ ] Revisar ficha de producto en móvil/desktop
- [ ] Validar contraste de colores
- [ ] Buscar elementos rotos o desalojados
- [ ] Verificar que imágenes cargan correctamente
- [ ] Comprobar que no hay typos

---

**Responsable:** Director de Diseño Digital  
**Última actualización:** 3 de diciembre de 2026
