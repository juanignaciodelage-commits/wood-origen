# Guía de Documentos Comerciales - Wood Origen

> **Privado y confidencial.** Estos documentos contienen información estratégica, comercial y funcional de Wood Origen. Nunca exponer en repositorio público ni en la web cliente. No están en Git (incluidos en `.gitignore`).

## 📋 Ubicación

Todos los documentos están en: `docs/referencias/`

## 🎯 Orden de Consulta (por prioridad)

### 1️⃣ WOOD_ORIGEN_Dossier_Web_V3_Visual.pdf
**Prioridad máxima. Consultar PRIMERO.**

- **Tamaño:** 12.1 MB
- **Actualizado:** 2 de diciembre de 2026 (más reciente)
- **Contenido:**
  - Especificaciones visuales actuales
  - Estructura de la web
  - Definiciones de categorías, familias y productos
  - Componentes UI/UX
  - Flujos de usuario
  - Colores, tipografía, iconografía
  - Cambios respecto a V2

**Cuándo consultar:** Antes de cualquier desarrollo. Es la fuente de verdad más actualizada.

---

### 2️⃣ Wood_Origen_Express_Dossier_Comercial.pdf
**Prioridad máxima. Consultar para Wood Origen Express.**

- **Tamaño:** 1.0 MB
- **Actualizado:** 30 de noviembre de 2026
- **Contenido:**
  - Productos y referencias de Wood Origen Express
  - Precios comerciales
  - Servicios específicos
  - Diferencias respecto a Wood Origen principal
  - Estrategia comercial Express

**Cuándo consultar:** Al desarrollar cualquier feature relacionada con Wood Origen Express.

---

### 3️⃣ Wood_Origen_Web_Enero_2027_Prediseño_Visual.pdf
**Prioridad máxima. Consultar para planificación futura.**

- **Tamaño:** 4.9 MB
- **Actualizado:** 30 de noviembre de 2026
- **Contenido:**
  - Layout y diseño futuro (enero 2027)
  - Nuevas funcionalidades planificadas
  - Cambios visuales próximos
  - Especificaciones de nuevas secciones

**Cuándo consultar:** Al planificar features futuras o cuando el V3 actual no especifique algo que se mencione aquí.

---

### 4️⃣ Wood_Origen_Central_Compras_V01.xlsx
**Prioridad máxima. Consultar para referencias comerciales.**

- **Tamaño:** 31.7 KB
- **Actualizado:** 1 de diciembre de 2026
- **Contenido:**
  - Catálogo maestro de materiales
  - Códigos de producto
  - Referencias de compra
  - Datos estructurados de materiales
  - Vinculación con "Mi Taller" (si aplica)

**Cuándo consultar:** Al crear/actualizar productos, categorías o familias. SIEMPRE vincular con este catálogo.

---

### 5️⃣ Wood_Origen_Dossier_Web_V2.pdf
**Prioridad media. Consultar solo si falta información en V3.**

- **Tamaño:** 15.2 MB
- **Actualizado:** 30 de noviembre de 2026
- **Contenido:**
  - Especificaciones de la versión anterior
  - Funcionalidades que pueden seguir vigentes
  - Detalles históricos
  - Cambios entre V2 y V3

**Cuándo consultar:** Si V3 no detalla algo específico, buscar en V2 (porque la funcionalidad podría estar vigente pero no mencionada en V3).

---

## 📐 Qué Contienen (resumen)

| Documento | Qué tiene | Para quién | Frecuencia |
|-----------|-----------|-----------|-----------|
| **V3 Visual** | Diseño, estructura, definiciones actuales | Developers, Designers | Siempre primero |
| **Express Comercial** | Productos Express, precios, servicios | Developers, Marketing | Features de Express |
| **Enero 2027 Prediseño** | Layout futuro, nuevas features | Developers, Planning | Planificación futura |
| **Central Compras** | Catálogo maestro, referencias | Developers, Admin | Crear/actualizar productos |
| **V2 Historical** | Detalles antiguos, funciones vigentes | Developers (fallback) | Si falta en V3 |

---

## ⚠️ Reglas Obligatorias

### ✅ SÍ DEBES

- **Consultar obligatoriamente** antes de desarrollar cualquier categoría, familia, producto, servicio o funcionalidad nueva
- **Analizar textos E imágenes** de los dossiers (estructura visual, flujos, componentes, tipografía)
- **Priorizar V3** como fuente de verdad
- **Vincular productos** con el catálogo maestro de materiales
- **Recuperar detalles funcionales** de V2 si siguen vigentes
- **Informar expresamente** si un documento no puede ser leído, interpretado o contiene ambigüedades

### ❌ NO DEBES

- **Inventar precios, códigos de producto, referencias técnicas** que no estén documentadas
- **Reinventar funcionalidades** ya definidas en los dossiers
- **Crear características** que no estén en los documentos sin aprobación previa
- **Exponer estos documentos** en GitHub públicamente
- **Mostrar contenido empresarial** privado en la web cliente
- **Dejar comentarios en código** que revelen información confidencial

---

## 🔄 Cómo Usar en el Desarrollo

### Cuando creas una nueva categoría:
1. Consulta **V3 Visual** → estructura y definición exacta
2. Consulta **Central Compras** → referencias de materiales vinculadas
3. Si no está en V3, consulta **V2** → ¿sigue vigente?
4. Implementa en código (nunca exponer datos privados en URLs/APIs públicas)

### Cuando creas un nuevo producto:
1. Consulta **V3 Visual** → estructura de producto
2. Consulta **Central Compras** → código exacto, referencias, materiales
3. Consulta **Express Comercial** → ¿es producto de Express?
4. Busca el precio en los dossiers → si no está, es "bajo consulta" (nunca inventar)

### Cuando diseñas una nueva funcionalidad:
1. Consulta **V3 Visual** → ¿cómo se estructura actualmente?
2. Consulta **Enero 2027 Prediseño** → ¿hay una visión futura?
3. Si está vigente en V2, traela a V3 (si no contradice lo nuevo)
4. Nunca crear funciones no documentadas sin aprobación

---

## 📞 Contacto y Cambios

Si un documento está desactualizado o incompleto:
1. **Informa en el código** (comentarios privados en control de versiones, NO en logs públicos)
2. **Solicita al usuario** actualización del documento correspondiente
3. **Pausa la implementación** si hay ambigüedad que cambie la decisión técnica

---

## 🔐 Checklist de Privacidad

Antes de hacer commit:

- [ ] ¿Hay rutas, archivos o carpetas privadas (`/data/`, `docs/referencias/`) en `.gitignore`?
- [ ] ¿He expuesto detalles sensibles de precios, notas internas o datos de clientes en código público?
- [ ] ¿He injertado información de los dossiers en comentarios que suban a GitHub?
- [ ] ¿He pasado datos privados a través de APIs públicas (nunca: costos internos, notas, referencias técnicas privadas)?
- [ ] ¿Mantienen los datos editable (Prisma + JSON) la separación entre datos públicos e internos?

---

**Última actualización:** 3 de diciembre de 2026  
**Versión:** 1.0
