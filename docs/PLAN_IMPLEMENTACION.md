# Plan de Implementación - WOOD ORIGEN

> Documento de planificación que alinea la estrategia empresarial (ESTRATEGIA_WOOD_ORIGEN.md) con el roadmap técnico (04_ROADMAP.md).

**Versión:** 1.0  
**Fecha:** Diciembre 2026  
**Estado:** Iniciando Fase 1

---

## 📋 Resumen Ejecutivo

WOOD ORIGEN se implementa en **7 fases**, evolucionando desde la fundación actual hacia una plataforma empresarial integral.

| Fase | Nombre | Duración Est. | Objeti Inicial | Objetivos Finales |
|------|--------|----------------|--|--|
| **1** | Auditoría e Infraestructura | Dic 2026 | Revisar proyecto actual, documentar, diagnosticar | Base sólida, documentación clara, problemas identificados |
| **2** | Mi Taller y Datos | Dic 2026 - Ene 2027 | Consolidar admin, modelo maestro materiales | Administrador privado operativo, importación Excel |
| **3** | Catálogo Funcional | Ene 2027 | Completar tarimas como modelo | Fichas reutilizables, publicación automática, solicitudes presupuesto |
| **4** | Ampliación Comercial | Feb-Mar 2027 | Escalar a todas las familias | Revestimientos, Vallas, Pérgolas, Interiores, Accesorios |
| **5** | Gestión Empresarial | Abr 2027 | Operaciones internas | Clientes, Presupuestos, Trabajos, Economía |
| **6** | Proyectos y Wood Lab | May 2027 | Conocimiento público | Galería de trabajos, Comparadores, Guías |
| **7** | Lanzamiento | Jun 2027 | Producción | Revisión integral, Vercel, Seguridad |

---

## 🎯 FASE 1: Auditoría e Infraestructura

### Duración: Diciembre 2026 (Semana 1-2)

### Objetivo

Analizar el proyecto existente, revisar documentación, identificar problemas de arquitectura, seguridad y persistencia. Preparar la base sólida para las siguientes fases.

### Tareas

#### 1.1 Análisis del Proyecto Actual

- [ ] **Leer documentación existente** (README, AGENTS, copilot-instructions, docs/)
- [ ] **Revisar estructura de carpetas** (`src/`, `app/`, `core/`, etc.)
- [ ] **Analizar dependencias** (`package.json`, versiones, compatibilidad)
- [ ] **Frontend:** Componentes, UI tokens, layouts
- [ ] **Backend:** Rutas API, lógica de negocio, servicios
- [ ] **Administrador:** Features actuales, permisos, flujos
- [ ] **Base de datos:** Schema Prisma, relaciones, datos de ejemplo
- [ ] **Catálogo actual:** Productos, servicios, categorías
- [ ] **Biblioteca multimedia:** Organización, carpetas, estado
- [ ] **Configuración Vercel:** Variables, build, deploy

**Deliverable:** Documento `DIAGNÓSTICO_FASE_1.md` con:
- Estado actual del proyecto
- Problemas identificados (seguridad, arquitectura, persistencia)
- Oportunidades de reutilización
- Recomendaciones prioritarias

#### 1.2 Compilación y Validación

- [ ] **Build:** `npm run build` → 0 errores
- [ ] **TypeScript:** `npm run typecheck` → 0 errores
- [ ] **Linting:** `npm run lint` → 0 errores (o documentar excepciones)
- [ ] **Tests:** `npm test` → pasar todas las pruebas existentes
- [ ] **Vercel preview:** Desplegar rama y probar
- [ ] **Local development:** `npm run dev` → funcionando sin advertencias críticas

**Deliverable:** Reporte de compilación + comando para reproducir

#### 1.3 Seguridad y Privacidad

- [ ] **Rutas privadas:** ¿Están protegidas? (`/admin`, `/api/admin/*`)
- [ ] **Autenticación:** Revisar implementación actual
- [ ] **Datos privados:** ¿Hay exposición de costes, márgenes, datos clientes en URLs/APIs públicas?
- [ ] **Secretos:** Verificar que `.env.local` no está en Git
- [ ] **Almacenamiento:** ¿Se usa localStorage para datos sensibles?
- [ ] **Validación de formularios:** ¿Se validan en cliente y servidor?

**Deliverable:** Documento `AUDITORÍA_SEGURIDAD.md` con vulnerabilidades y fixes prioritarios

#### 1.4 Persistencia de Datos

- [ ] **PostgreSQL:** ¿Funciona correctamente?
- [ ] **JSON adapter:** ¿Se usa como fallback?
- [ ] **Migraciones Prisma:** Revisar estado actual
- [ ] **Seed data:** Verificar datos de ejemplo
- [ ] **Búsqueda:** ¿Cómo se implementan búsquedas? (SQL, índices)

**Deliverable:** Documento `VALIDACIÓN_PERSISTENCIA.md` con estado de la BD

#### 1.5 Biblioteca Multimedia

- [ ] **Carpetas:** Revisar estructura en `public/images/`
- [ ] **Nombres:** ¿Siguen convención clara?
- [ ] **Formatos:** ¿Están optimizados (WebP, responsive)?
- [ ] **Metadatos:** ¿Hay documentación de qué es cada imagen?
- [ ] **Cobertura:** ¿Faltan imágenes para secciones?

**Deliverable:** Documento `INVENTARIO_MULTIMEDIA.md` con:
- Estructura actual de carpetas
- Estado de optimización
- Imágenes faltantes por familia
- Plan de organización futuro

#### 1.6 Documentación

- [ ] **README:** ¿Está actualizado?
- [ ] **AGENTS.md:** ¿Contiene instrucciones vigentes?
- [ ] **copilot-instructions.md:** Sincronizado con AGENTS.md
- [ ] **docs/:** ¿Existen? ¿Están completos?
- [ ] **Crear:** `docs/ESTRATEGIA_WOOD_ORIGEN.md` (ya creado ✅)
- [ ] **Crear:** `docs/PLAN_IMPLEMENTACION.md` (este archivo)
- [ ] **Actualizar:** README con nueva estructura

**Deliverable:** Documentación consolidada y linkada

#### 1.7 Componentes Reutilizables

- [ ] **UI System:** Revisar `src/ui/primitives` y `src/ui/composed`
- [ ] **Theme tokens:** Verificar que se usan correctamente
- [ ] **Naming:** ¿Siguen convención de dot notation?
- [ ] **Cobertura:** ¿Hay componentes duplicados?

**Deliverable:** Documento `INVENTARIO_COMPONENTES.md` con:
- Componentes existentes
- Oportunidades de reutilización
- Componentes a crear para futuras familias

### Criterios de Éxito

✅ Build sin errores  
✅ TypeScript sin errores  
✅ Tests pasando  
✅ Documentación clara y completa  
✅ Problemas de seguridad identificados  
✅ Problemas de persistencia identificados  
✅ Plan de fixes prioritarios documentado  

### Bloqueadores Potenciales

⚠️ Código no compilable o con warnings críticos → Fix inmediato  
⚠️ Autenticación rota → Revisar y documentar  
⚠️ BD desconectada → Validar conexión y permisos  
⚠️ Secretos expuestos → Cambiar credenciales inmediatamente  

### Siguiente Fase

Basándose en los diagnósticos de Fase 1, comenzar Fase 2 (Mi Taller y Datos).

---

## 📦 FASE 2: Mi Taller y Datos

### Duración: Diciembre 2026 - Enero 2027 (Semana 3-6)

### Objetivo

Consolidar el backoffice privado (Mi Taller) como centro operativo. Definir y validar el modelo maestro de materiales. Establecer separación clara entre datos públicos e internos.

### Tareas Principales

#### 2.1 Modelo Maestro de Materiales

- [ ] **Definir schema Prisma** completo para materiales
- [ ] **Campos:** Referencia propia, referencias proveedores, familia, subfamilia, dimensiones, unidades compra/venta, precios, historial, documentación
- [ ] **Variantes:** Implementar sistema de variantes
- [ ] **Proveedores:** Relaciones con múltiples proveedores
- [ ] **Favoritos:** Marcar materiales como favoritos
- [ ] **Estados:** Aprobación, Publicación (Borrador → Publicado)

**Deliverable:** Schema Prisma validado, migraciones, seed data

#### 2.2 Importación Excel

- [ ] **Parser Excel:** Usando librería `xlsx` o `exceljs`
- [ ] **Validación de columnas:** Detectar formato incorrecto
- [ ] **Vista previa:** Mostrar primeras filas antes de importar
- [ ] **Detección:** Duplicados, referencias nuevas, variantes, proveedores, cambios de precio
- [ ] **Gestión de Novedades:** Crear sección donde materiales nuevos se revisan antes de publicar
- [ ] **Auditoria:** Registrar historial de importaciones
- [ ] **UI:** Crear interfaz en Mi Taller para importar

**Deliverable:** Ruta API `/api/v1/admin/import/excel`, UI en Mi Taller, tests

#### 2.3 Sistema de Publicación

- [ ] **Estados:** Borrador → Pendiente de revisión → Aprobado → Publicado → Despublicado → Archivado
- [ ] **Validación:** Antes de publicar, comprobar información suficiente
- [ ] **Preview:** Permitir ver cómo se verá el producto público
- [ ] **Frontend:** Solo recibe campos autorizados, nunca costes internos
- [ ] **Actualización:** Cambios de precios/imágenes reflejados correctamente en producción

**Deliverable:** Lógica de publicación, validaciones, UI de previsualización

#### 2.4 Autenticación y Autorización

- [ ] **Revisar auth actual:** ¿Funciona?
- [ ] **Roles:** Administrador, Editor, Visualizador (definir según necesidad)
- [ ] **Rutas privadas:** Proteger `/admin/*` y `/api/admin/*`
- [ ] **Sesión:** Implementar logout, timeout
- [ ] **Permisos:** ¿Quién puede aprobar? ¿Quién puede publicar?

**Deliverable:** Sistema de roles, middleware de autenticación, tests de autorización

#### 2.5 Clientes y Oportunidades (Mínimo MVP)

- [ ] **Modelo Cliente:** Nombre, contacto, ubicación, historial
- [ ] **Modelo Oportunidad:** Cliente, servicios/materiales de interés, estado
- [ ] **Conversion:** Solicitud de presupuesto (formulario web) → Oportunidad
- [ ] **Estados:** Nueva → Contactado → Visita pendiente → En estudio → Presupuesto enviado → Aceptado/Rechazado
- [ ] **UI básica:** Listar, editar, crear clientes y oportunidades

**Deliverable:** Schema, rutas API, UI básica en Mi Taller

#### 2.6 Presupuestos (Estructura Base)

- [ ] **Modelo Presupuesto:** Cliente, materiales, cantidades, precios, formas de pago
- [ ] **Detalles:** Materiales, Mano de obra, Transporte, Ayudantes, Gastos, Descuentos, Impuestos
- [ ] **Versión comercial:** Excluir costes internos, márgenes
- [ ] **Formas de pago:** Único, Anticipo+Final, Tres etapas
- [ ] **UI:** Crear, editar, generar versión comercial, generar PDF

**Deliverable:** Schema, lógica de cálculo, generación de PDF, UI

### Criterios de Éxito

✅ Importación Excel funcionando  
✅ Modelo maestro de materiales completo  
✅ Sistema de publicación (Borrador → Publicado)  
✅ Autenticación y autorización funcionando  
✅ Clientes y oportunidades creados  
✅ Presupuestos generados  
✅ Tests de integración pasando  
✅ Documentación de modelos y APIs  

### Siguiente Fase

Fase 3 utilizará tarimas como modelo de fichas reutilizables.

---

## 🏢 FASE 3: Catálogo Funcional

### Duración: Enero 2027 (Semana 7-10)

### Objetivo

Completar tarimas como modelo de fichas reutilizables. Implementar sistema de publicación desde administrador. Integrar solicitudes de presupuesto.

### Tareas Principales

#### 3.1 Ficha Universal de Producto

- [ ] **Schema:** Crear ficha completa con todos los campos (ver sección 11 de ESTRATEGIA)
- [ ] **Variantes:** Implementar sistema de variantes (colores, acabados, tamaños)
- [ ] **Galería:** Múltiples imágenes, zoom, detalles de textura
- [ ] **Documentación:** PDFs técnicos adjuntos
- [ ] **Accesorios:** Productos relacionados
- [ ] **SEO:** Metadatos completos, URLs amigables
- [ ] **Publicación:** Integrar con sistema de estados (Borrador → Publicado)

**Deliverable:** Schema, Componentes React, Rutas API

#### 3.2 Tarimas: Implementación Completa

- [ ] **4 familias:** Maderas naturales, Termotratadas, Bambú, Composite
- [ ] **Especies:** Todas las listadas (Pino, Iroko, Ipé, etc.)
- [ ] **Imágenes:** Incorporar las existentes en `public/images/`
- [ ] **Acabados:** Integrar con sección 13 (Muestras y acabados)
- [ ] **Fichas:** Una ficha por especie, con variantes de acabado
- [ ] **Calculadora:** Superficie → m² → Merma → Precio (ver sección 14)
- [ ] **Solicitud de presupuesto:** Desde la ficha de tarima

**Deliverable:** Tarimas completamente funcionales, calculadora, UI

#### 3.3 Acabados y Muestras

- [ ] **Acabados maestros:** Natural mate, Miel, Roble claro, Teca, Nogal, Gris, Negro
- [ ] **Atributos:** Nombre, imagen, tratamiento, compatibilidad, disponibilidad, precio
- [ ] **Muestras físicas:** Opción de solicitar muestras
- [ ] **Visualización:** Mostrar en fichas de producto
- [ ] **UI:** Administración de acabados en Mi Taller

**Deliverable:** Sistema de acabados, UI

#### 3.4 Calculadoras Comerciales

- [ ] **Tarimas:** Superficie → Merma → Material → Rastreles → Clips → Tornillería → Tratamiento → Transporte → Instalación
- [ ] **Componente reutilizable:** `Calculator.tsx`
- [ ] **Diferenciación:** Material, Mano de obra, Complementos, Servicios, Impuestos
- [ ] **Estado:** Presupuesto orientativo vs. confirmado (nunca confundir)
- [ ] **Integración:** Desde ficha de producto, generar solicitud de presupuesto

**Deliverable:** Componente, lógica de cálculo, tests

#### 3.5 Integración: Solicitudes → Oportunidades

- [ ] **Formulario mejorado:** Captar más datos (ubicación, fotos, notas)
- [ ] **Almacenamiento:** Guardar en modelo Solicitud
- [ ] **Conversión:** Botón "Crear oportunidad" desde Mi Taller
- [ ] **Linkeo:** Cliente, Oportunidad, Presupuesto relacionados
- [ ] **Email:** Notificar al administrador cuando llega solicitud

**Deliverable:** Ruta API mejorada, lógica de conversión, emails

#### 3.6 Publicación desde Administrador

- [ ] **Interfaz:** Listar productos, cambiar estado, previsualizar
- [ ] **Validación:** Comprobar campos mínimos antes de publicar
- [ ] **Versionado:** Mantener historial de cambios
- [ ] **Cache:** Invalidar caché cuando se publica

**Deliverable:** UI en Mi Taller, lógica de publicación

### Criterios de Éxito

✅ Tarimas completamente operativas  
✅ Fichas reutilizables funcionando  
✅ Acabados integrados  
✅ Calculadora de presupuestos funcional  
✅ Solicitudes → Oportunidades integradas  
✅ Publicación desde admin automática  
✅ SEO dinámico para todas las tarimas  
✅ Tests de integración pasando  

### Tarimas como Modelo

Fase 4 reutilizará la arquitectura de tarimas para:
- Revestimientos
- Vallas
- Celosías
- Pérgolas
- Interiores
- Accesorios

---

## 🏗️ FASES 4-7: Continuar con Fases Subsecuentes

Basadas en el modelo de Fase 3:

- **Fase 4:** Ampliación comercial (Revestimientos, Vallas, Celosías, Pérgolas, Interiores, Accesorios)
- **Fase 5:** Gestión empresarial (Trabajos, Cobros, Gastos, Herramientas)
- **Fase 6:** Proyectos y Wood Lab (Galería, Comparadores, Guías)
- **Fase 7:** Lanzamiento (Revisión integral, Vercel, Seguridad)

Ver `ESTRATEGIA_WOOD_ORIGEN.md` secciones 33-36 para detalles.

---

## 🚨 Dependencias y Bloqueos

### Críticos (Bloquean resto de fases)

| Bloqueo | Solución |
|---------|----------|
| BD no conecta | Validar variables de entorno, permisos, provider |
| Auth rota | Revisar sesión, tokens, permisos |
| Build falla | Revisar TypeScript, dependencias |

### Importantes (Ralentizan progreso)

| Item | Riesgo | Mitigación |
|------|--------|-----------|
| Imágenes faltantes | No poder mostrar productos | Crear placeholder, documentar faltantes |
| Schema incompleto | Cambios arquitectura posteriores | Revisar bien antes de migración |
| Tests incompletos | Regresiones no detectadas | Escribir tests conforme se desarrolla |

---

## 📊 Métricas de Progreso

Usar para seguimiento:

| Fase | % Código | % Tests | % Docs | % QA |
|------|----------|---------|--------|------|
| 1 | 10% | 20% | 60% | 50% |
| 2 | 30% | 40% | 70% | 60% |
| 3 | 50% | 60% | 80% | 70% |
| 4 | 70% | 75% | 85% | 75% |
| 5 | 85% | 85% | 90% | 80% |
| 6 | 95% | 90% | 95% | 85% |
| 7 | 100% | 95% | 100% | 100% |

---

## 📝 Registro de Sesiones

Tras finalizar cada sesión, actualizar:

**Sesión [N]:** [Fecha]
- ✅ Completado: [X, Y, Z]
- 📝 Modificado: [archivos]
- 🧪 Tests: [estado]
- ⚠️ Pendiente: [bloqueadores]
- 🎯 Siguiente: [tarea prioritaria]

---

## 🔗 Referencias

- `docs/ESTRATEGIA_WOOD_ORIGEN.md` - Estrategia integral
- `docs/04_ROADMAP.md` - Roadmap técnico anterior
- `docs/DIAGNÓSTICO_FASE_1.md` - (a crear en Fase 1)
- `docs/AUDITORÍA_SEGURIDAD.md` - (a crear en Fase 1)
- `README.md` - Instrucciones de desarrollo

---

**Versión 1.0 | Diciembre 2026**
