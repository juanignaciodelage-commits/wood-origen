# WOOD ORIGEN — Roadmap de Desarrollo

**Versión:** 1.0  
**Fecha:** 3 de diciembre de 2026  
**Responsable:** Director de Diseño Digital

---

## 1. Contexto actual

### Completado (Diciembre 2026)

✅ Infraestructura base Next.js 16  
✅ Prisma 6 + JSON/SQLite  
✅ Autenticación básica  
✅ Mi Taller (backoffice privado)  
✅ 15 productos en base de datos  
✅ Página de inicio  
✅ Página de Tarimas con filtros  
✅ Fichas de producto  
✅ Cabecera y navegación  
✅ Identidad visual (Oliva, Crema, Madera)  
✅ Documentación de marca y diseño  

### Fases de implementación comercial

```
FASE 1 (Actual):  Tarimas completamente funcional
FASE 2:           Revestimientos como segunda referencia
FASE 3:           Pérgolas con configurador básico
FASE 4:           Vallas, celosías, casetas
FASE 5:           Entramado ligero y servicios
FASE 6:           Optimización y mejora continua
```

---

## 2. FASE ACTUAL: Tarimas (Diciembre 2026 - En Progreso)

**Objetivo:** Referencia visual y funcional para todas las familias.

### Funcionalidades a completar

- [ ] Filtros dinámicos completamente funcionales
  - [ ] Tono (Claro, Medio, Oscuro)
  - [ ] Mantenimiento (Nulo, Bajo, Medio, Alto)
  - [ ] Uso (Residencial, Alto tránsito, Comercial)
  - [ ] Búsqueda de texto
- [ ] Galería de imágenes por variante
  - [ ] Si hay foto: mostrar galería
  - [ ] Si no hay foto: placeholder coherente
- [ ] Selector de variantes visual (píldoras de color)
- [ ] Calculadora de superficie
  - [ ] Input de m²
  - [ ] Ajuste por cortes (%)
  - [ ] Resultado estimado
- [ ] Selector de largos disponibles (dropdown)
- [ ] Especificaciones técnicas
  - [ ] Escuadría
  - [ ] Origen
  - [ ] Acabado
- [ ] Accesorios relacionados (si existen)
- [ ] Productos similares
- [ ] Validación de datos
  - [ ] No duplicados en listado
  - [ ] Atributos consistentes
  - [ ] Imágenes vinculadas

### Cambios de UX/UI a implementar

- [ ] Mejorar jerarquía de filtros (agrupar por categoría)
- [ ] Responsive: Filtros en drawer móvil
- [ ] Contador de resultados actualizado en tiempo real
- [ ] "Limpiar filtros" como botón visual
- [ ] Galería: Thumbnails bajo imagen (desktop) o swiper (móvil)
- [ ] Especificaciones: Tabla con términos claros
- [ ] CTA "Solicitar presupuesto" consistente en todas las fichas

### Criterios de aceptación

✅ 9 productos de Tarimas listados sin duplicados  
✅ Filtros funcionan independientemente (combinables)  
✅ Búsqueda funciona en nombre y descripción  
✅ Selector de variantes cambia especificaciones  
✅ Galería responde a cambio de variante  
✅ Responsive funciona en móvil/desktop  
✅ Performance Lighthouse 90+  
✅ Accesibilidad WCAG AA  
✅ Tests pasan  

---

## 3. FASE 2: Revestimientos (Enero 2027)

**Objetivo:** Segunda familia como patrón reutilizable.

### Cambios esperados respecto a Tarimas

- Atributos ligeramente diferentes (Perfil en lugar de "Uso")
- Galería de aplicaciones antes/después
- Especificaciones más complejas
- Posible calculadora similar (superficie)

### Tareas

- [ ] Verificar productos de revestimientos en base de datos
- [ ] Ajustar modelo de datos si es necesario
- [ ] Reutilizar componentes de Tarimas
- [ ] Crear ficha de Revestimientos
- [ ] Implementar atributos específicos
- [ ] Galería: aplicaciones en contexto
- [ ] Testing y validación

---

## 4. FASE 3: Pérgolas (Febrero 2027)

**Objetivo:** Familia con configurador visual.

### Especial: Configurador

- Selector visual de tipo (autoportante, adosada, modular)
- Input de dimensiones (ancho, largo, alto)
- Selector de acabado
- Visualización 2D (si es posible)
- Cálculo de materiales aproximado
- Exportar especificación

### Tareas

- [ ] Verificar productos de pérgolas en BD
- [ ] Diseñar componente "Configurador"
- [ ] Implementar lógica de cálculo
- [ ] Galería de proyectos realizados
- [ ] Especificaciones complejas
- [ ] Testing en móvil/desktop

---

## 5. FASE 4: Vallas, celosías, casetas (Marzo 2027)

**Objetivo:** Familias adicionales con patrones ya conocidos.

### Vallas y celosías

- Reutilizar patrón de Tarimas
- Galería antes/después de instalaciones
- Atributos: Tipo, acabado, densidad

### Casetas

- Catálogo de modelos predefinidos
- Galería de proyectos
- Opciones de personalización
- Especificaciones constructivas

---

## 6. FASE 5: Servicios y mantenimiento (Abril 2027)

**Objetivo:** Completar ofertas comerciales no-producto.

### Mantenimiento

- [ ] Página con 6 servicios principales
- [ ] Formulario de descripción de necesidad
- [ ] Galería antes/después
- [ ] Solicitud de valoración
- [ ] Horario de atención

### Servicios generales

- [ ] Página de servicios
- [ ] Descripción clara de cada uno
- [ ] Contacto/presupuesto por cada servicio

### Proyectos realizados

- [ ] Galería de proyectos
- [ ] Fotos antes/después
- [ ] Descripción breve del proyecto
- [ ] Cliente y ubicación (si es permitido)
- [ ] Duración y materiales utilizados

---

## 7. FASE 6: Optimizaciones y mejora continua (Mayo 2027+)

### Frontend

- [ ] Storybook para catálogo de componentes
- [ ] Animaciones y microinteracciones
- [ ] Modo oscuro (si es apropiado)
- [ ] Búsqueda avanzada / facetas más complejas
- [ ] Comparativa de productos

### Backend

- [ ] API RESTful completa y documentada
- [ ] Webhooks para eventos (new order, etc.)
- [ ] Exportar catálogo en formatos (JSON, CSV, PDF)
- [ ] Sistema de notificaciones

### Mi Taller

- [ ] Integración más profunda con frontend público
- [ ] Dashboard de solicitudes
- [ ] Generación automática de presupuestos
- [ ] Sistema de pagos

### Datos

- [ ] Importación masiva de Excel
- [ ] Validación de integridad
- [ ] Deduplicación automática
- [ ] Auditoria de cambios

---

## 8. Prioridades de corto plazo (Próximas 2 semanas)

1. **Completar Tarimas**
   - Validar ausencia de duplicados
   - Verificar filtros dinámicos
   - Mejorar galería
   - Responsive en móvil

2. **Crear documentación de desarrollo**
   - Guía de agregar nueva familia
   - Patrón de componentes reutilizable
   - Testing checklist

3. **Preparar importación de datos**
   - Ubicación acordada: `docs/datos-para-importar/`
   - Documentar exactamente qué archivos colocar
   - Validar que importer funciona correctamente

4. **Mejorar identidad visual**
   - Integrar logos oficiales (si están disponibles)
   - Validar paleta de colores
   - Responsive de cabecera

---

## 9. Riesgos y mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|------------|--------|-----------|
| Datos incompletos en BD | Media | Alto | Validar antes de publicar |
| Imágenes no disponibles | Alta | Medio | Usar placeholders etiquetados |
| Atributos inconsistentes | Media | Medio | Crear vocabulario controlado |
| Performance | Baja | Medio | Monitorear Lighthouse |
| Cambios de requisitos | Media | Alto | Documentar decisiones |

---

## 10. Dependencias externas

- 📸 **Fotografías de productos:** Necesarias para Tarimas, Revestimientos
- 📄 **Catálogo maestro Excel:** Para vincular materiales con productos
- 🎨 **Recursos gráficos:** Logotipos, iconos, imágenes de proyectos
- 📊 **Datos comerciales:** Especificaciones, proveedores, precios (internos)

---

## 11. Métricas de éxito

### Por fase

**Tarimas:**
- 9/9 productos listados sin duplicados
- Filtros funcionando (100% de combinaciones)
- 90+ Lighthouse score
- WCAG AA compliance
- 0 errores de TypeScript

**Revestimientos:**
- 100% de productos públicos correctamente clasificados
- Patrón reutilizable validado
- Documentación clara para siguientes familias

**Pérgolas:**
- Configurador funcional en 90% de casos
- Móvil responsive
- Galería antes/después cargada

---

## 12. Comunicación y cambios

**Revisión mensual:**
- Revisar avance vs planificado
- Ajustar roadmap si es necesario
- Documentar cambios de requisitos
- Reunión con stakeholders

**Cambios de prioridad:**
- Documentar razón del cambio
- Actualizar este documento
- Comunicar al equipo

---

## 13. Próxima revisión

**Fecha:** 7 de enero de 2027  
**Responsables:** Director de Diseño, Product Manager  
**Agenda:**
- [ ] Tarimas: 100% completado?
- [ ] Problemas encontrados
- [ ] Ajustes necesarios
- [ ] Inicio de Revestimientos

---

**Versión:** 1.0  
**Creado:** 3 de diciembre de 2026  
**Próxima revisión:** 7 de enero de 2027
