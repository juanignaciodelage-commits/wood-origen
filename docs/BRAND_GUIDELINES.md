# WOOD ORIGEN — Guía de Identidad Visual

**Versión:** 1.0  
**Fecha:** 3 de diciembre de 2026  
**Responsable:** Director de Diseño Digital

---

## 1. Visión de marca

WOOD ORIGEN es una empresa especializada en diseño, suministro, instalación, reparación y construcción en madera ubicada en El Masnou, Barcelona.

**Nuestra identidad visual combina:**
- Artesanía contemporánea
- Arquitectura mediterránea
- Naturaleza y autenticidad
- Materiales nobles
- Precisión técnica
- Estética rústica y sofisticada

La web debe transmitir que somos especialistas en madera, no una tienda genérica. Cada elemento visual comunica experiencia, calidad y compromiso con el cliente.

---

## 2. Paleta de color

### Colores primarios

| Nombre | Valor | Uso | Ejemplo |
|--------|-------|-----|---------|
| **Oliva** | #414125 | Cabecera, botones primarios, acentos fuertes | Fondo del header, CTA principales |
| **Crema** | #FAF6EE | Fondos neutrales, espacios de respiro | Fondo principal, secciones de contenido |
| **Madera** | #D9BC99 | Detalles, acentos cálidos, enlaces | Bordes, separadores, acentos decorativos |

### Colores secundarios

| Nombre | Valor | Uso |
|--------|-------|-----|
| **Gris texto** | #666666 | Párrafos, descripciones |
| **Gris claro** | #EEEEEE | Divisores, fondos alternativos |
| **Blanco** | #FFFFFF | Tarjetas, overlays, contraposición |

### Accesibilidad de contraste

- Oliva (#414125) sobre Crema (#FAF6EE): **Ratio 10.2:1** ✅ AAA
- Oliva (#414125) sobre Blanco (#FFFFFF): **Ratio 11:1** ✅ AAA
- Madera (#D9BC99) sobre Crema (#FAF6EE): **Ratio 2.1:1** ⚠️ AA solo para textos grandes
- Texto gris (#666666) sobre Crema (#FAF6EE): **Ratio 4.5:1** ✅ AA

**Regla:** Evita usar Madera (#D9BC99) como texto pequeño sobre fondos claros. Úsalo solo para detalles decorativos o títulos grandes.

---

## 3. Tipografía

### Fuentes recomendadas

| Rol | Fuente | Pesos | Uso |
|-----|--------|-------|-----|
| **Encabezados** | Georgia, serif | 400, 700 | h1, h2, h3; títulos de secciones |
| **Cuerpo** | -apple-system, Segoe UI, sans-serif | 400, 600 | Párrafos, descripciones, UI |
| **Monoespaciada** | Courier New, monospace | 400 | Especificaciones técnicas, códigos |

### Tamaños y jerarquía

| Elemento | Tamaño | Peso | Altura de línea | Uso |
|----------|--------|------|-----------------|-----|
| h1 | 48–56px | 700 | 1.2 | Título de página |
| h2 | 32–40px | 700 | 1.3 | Secciones principales |
| h3 | 24–28px | 600 | 1.4 | Subsecciones |
| Body | 16px | 400 | 1.6 | Párrafos |
| Small | 14px | 400 | 1.5 | Descripciones, etiquetas |

**Regla:** Mantén contraste tipográfico claro. Los tamaños deben escalar proporcionalmente en móvil (90–95% en pantallas pequeñas).

---

## 4. Logotipo y marca

### Uso correcto

✅ **SÍ:**
- Usar `WO_horizontal_oliva.svg` en cabecera (ancho: 200–240px en desktop, 160px en móvil)
- Usar monograma `WO_monograma_oliva.svg` en iconografía pequeña (favicon, botones)
- Respetar espacios en blanco alrededor (mínimo el 25% del ancho del logo)
- Escalar proporcionalmente sin deformar

❌ **NO:**
- Rediseñar, modificar proporciones o agregar efectos
- Cambiar el color (excepto versión en blanco para fondos oscuros si existe)
- Usar versiones distorsionadas o de baja resolución
- Incrustar dentro de otras formas o botones sin espacio

---

## 5. Elementos gráficos

### Fotografía

- **Estilo:** Fotografías reales de proyectos, materiales y aplicaciones
- **Composición:** Planos generales que muestren el resultado final, detalles constructivos, uso del espacio
- **Iluminación:** Natural, cálida, que destaque la textura y color de la madera
- **Perspectiva:** Preferir ángulos que comuniquen profundidad (esquinas, líneas de fuga)

**Imágenes conceptuales:**
- Usar solo cuando no hay fotografías reales disponibles
- Etiquetar claramente como "Imagen conceptual"
- No presentarlas como fotografías de trabajos realizados
- Reemplazar tan pronto como haya contenido real

### Texturas y patrones

- Usar texturas sutiles que evoqen madera (wood grain, fibras naturales)
- Mantener el contraste legible en texto superpuesto
- Evitar patrones repetitivos fuertes que causen fatiga visual

### Iconografía

- Usar iconos simples, geométricos y consistentes
- Oliva (#414125) como color predeterminado
- Tamaño mínimo: 16×16px para iconos de interfaz

---

## 6. Componentes y patrones

### Botones

**Primario** (CTA principal):
- Fondo: Oliva #414125
- Texto: Crema #FAF6EE
- Padding: 12–16px × 24–32px
- Redondeado: 4–6px
- Hover: Oscurecer 10% o agregar sombra sutil

**Secundario** (Acciones alternativas):
- Borde: 1–2px Oliva
- Fondo: Transparente
- Texto: Oliva
- Hover: Fondo Crema claro o Oliva al 10%

**Deshabilitado:**
- Opacidad: 50%
- Cursor: not-allowed

### Tarjetas

- Fondo: Blanco o Crema
- Borde: 1px Gris claro o Madera sutil
- Sombra: 0 2px 8px rgba(65,65,37,0.08)
- Padding: 24–32px
- Redondeado: 4–8px
- Hover: Elevar sombra, cambio de escala sutil (1.02x)

### Separadores y divisores

- Color: Madera #D9BC99 o Gris claro #EEEEEE
- Grosor: 1px
- Margen: 32–48px vertical

### Fondos de sección

Alternar entre:
1. Crema #FAF6EE (por defecto)
2. Blanco #FFFFFF (alternativo)
3. Gris claro #EEEEEE (opcional, para contraste)

Evitar: Fondos de color saturado que compitan con la madera o el contenido.

---

## 7. Composición y layout

### Principios de diseño

1. **Jerarquía clara:** El elemento más importante debe ser el más grande, contrastante y bien posicionado.
2. **Espaciado consistente:** Usar escala de espacios: 8px, 16px, 24px, 32px, 48px, 64px.
3. **Alineación:** Usar grid de 12 columnas (desktop) y ajustar en móvil.
4. **Whitespace inteligente:** No es vacío; es intención. Respeta los espacios entre bloques.
5. **Fotografía como protagonista:** Usar imágenes grandes que cuenten historias, no decorativas.

### Estructura de página

```
┌─────────────────────────────────┐
│  CABECERA (navbar fija)         │
├─────────────────────────────────┤
│                                 │
│  HERO (imagen grande + texto)   │
│                                 │
├─────────────────────────────────┤
│  SECCIÓN 1 (contenido)          │
├─────────────────────────────────┤
│  SECCIÓN 2 (productos/servicios)│
├─────────────────────────────────┤
│  SECCIÓN 3 (CTA/contacto)       │
├─────────────────────────────────┤
│  PIE DE PÁGINA                  │
└─────────────────────────────────┘
```

### Márgenes y padding

- Padding principal (entre cabecera/footer y contenido): 48–64px
- Padding interior de tarjetas: 24–32px
- Margen entre bloques: 32–64px
- En móvil: Reducir 50% (24–32px padding, 16–32px márgenes)

---

## 8. Responsive design

### Breakpoints

| Dispositivo | Ancho | Columnas |
|-------------|-------|----------|
| Móvil | 320–767px | 1–2 |
| Tablet | 768–1023px | 2–4 |
| Desktop | 1024px+ | 12 |

### Ajustes por pantalla

**Móvil:**
- Tipografía: Reducir 10–15%
- Espaciados: Reducir 50%
- Imágenes: Full-width con padding horizontal mínimo
- Navegación: Menú hamburguesa, no horizontal
- Tarjetas: Stack verticalmente

**Tablet:**
- Comenzar a mostrar dos columnas
- Tipografía: Escala media
- Imágenes: 1–2 columnas

**Desktop:**
- Tipografía y espaciados: Escala completa
- Imágenes: 2–3 columnas
- Layouts complejos permitidos

---

## 9. Accesibilidad

### Requisitos mínimos

✅ **Contraste:** Ratio WCAG AA (4.5:1 mínimo para texto normal)
✅ **Texto alternativo:** Todas las imágenes con `alt` descriptivo
✅ **Navegación:** Tecla Tab funcional en todos los elementos interactivos
✅ **Focus visible:** Indicador claro de foco en botones, enlaces e inputs
✅ **Semántica HTML:** Usar h1–h6, nav, main, article, button, link correctamente
✅ **Labels:** Todo input con label asociado (no solo placeholder)

### Colores y contrastes

- No transmitir información **solo** mediante color (acompañar con texto, iconos o patrones)
- Revisar en modo escala de grises
- Probar con simuladores de daltonismo (Stark, Color Oracle)

---

## 10. Ejemplos prácticos

### ✅ CORRECTO: Uso de identidad

**Página de inicio:**
- Cabecera con logo Oliva sobre fondo Oliva (inverted)
- Hero con fotografía grande + overlay Oliva semi-transparente + texto Crema
- Secciones que alternan Crema y Blanco
- Botones Oliva con relleno
- Separadores Madera sutiles

**Página de producto:**
- Imagen grande a la izquierda
- Panel derecho con selector de variantes, especificaciones y CTA
- Fondo Blanco con detalles Madera
- Botón "Solicitar presupuesto" Oliva prominente

**Footer:**
- Fondo Oliva
- Texto Crema
- Enlaces en Madera (hover: más cálido)

### ❌ INCORRECTO: Evitar

- Usar colores RGB puros o pasteles que no sean los definidos
- Mezclar tipografías sans-serif y serif de manera inconsistente
- Redondear excesivamente todas las esquinas (máximo 6–8px)
- Degradados artificiales que no respeten la paleta
- Superposiciones opacas muy fuertes que oscurezcan fotos
- Textos pequeños en colores débiles (Madera sobre Crema)
- Diseños simétricos rígidos (preferir asimetría dinámica)
- Iconografía compleja o inconsistente

---

## 11. Checklist de auditoría visual

Antes de publicar cualquier cambio:

- [ ] Colores usan hexadecimales exactos de la paleta (#414125, #FAF6EE, #D9BC99)
- [ ] Tipografía respeta h1–h3 en tamaños y pesos correctos
- [ ] Contraste WCAG AA validado
- [ ] Logo sin rediseños, respeta proporciones originales
- [ ] Espaciados siguen escala de 8px
- [ ] Responsive funciona en móvil, tablet y desktop
- [ ] Focus visible en elementos interactivos
- [ ] Imágenes conceptuales etiquetadas claramente
- [ ] Fotografías reales prioridad sobre placeholders
- [ ] No hay "imágenes pendientes" en secciones finales
- [ ] Botones y CTAs son claros y accesibles
- [ ] Navegación coherente entre páginas

---

## 12. Contacto y preguntas

Para cambios en la identidad visual o clarificaciones:
- Revisar este documento antes de proponer cambios
- Consultar los prototipos maestros en `docs/WO_MASTER_V01/`
- Proponer cambios alineados con la visión de marca
- Documentar cualquier excepción justificada

**Última revisión:** 3 de diciembre de 2026
