# 📚 Índice de Documentación - WOOD ORIGEN

> Guía de referencia para encontrar rápidamente la documentación que necesitas.

---

## 🎯 Comienza aquí (según tu rol)

### 👨‍💼 Propietario / Gestor de Proyecto

1. **[ESTRATEGIA_WOOD_ORIGEN.md](ESTRATEGIA_WOOD_ORIGEN.md)** (Secciones 1-7, 25-26)
   - Qué es WOOD ORIGEN y visión empresarial
   - Ecosistema digital (Web + Mi Taller + Wood Lab)
   - Estructura de la web comercial
   - Personalidad verbal de la marca

2. **[PLAN_IMPLEMENTACION.md](PLAN_IMPLEMENTACION.md)** (Resumen ejecutivo + Fases)
   - Roadmap de 7 fases
   - Duración estimada
   - Dependencias y bloqueos
   - Métricas de progreso

3. **[README.md](../README.md)** (Sections 1-5)
   - Cómo funciona por dentro (en palabras simples)
   - La web pública
   - El panel de administración

---

### 👨‍💻 Desarrollador / Arquitecto de Software

1. **[ESTRATEGIA_WOOD_ORIGEN.md](ESTRATEGIA_WOOD_ORIGEN.md)** (TODO - 36 secciones)
   - Visión empresarial
   - Especificaciones comerciales detalladas (tarimas, revestimientos, pérgolas, etc.)
   - Arquitectura de datos
   - Seguridad y privacidad

2. **[PLAN_IMPLEMENTACION.md](PLAN_IMPLEMENTACION.md)** (TODO)
   - Fase actual (checklist detallado)
   - Dependencias técnicas
   - Criterios de éxito

3. **[AGENTS.md](../AGENTS.md)** (Reglas técnicas)
   - Estructura modular y hexagonal
   - Composed components (UI)
   - Validación con Zod
   - Persistencia (JSON + Prisma)
   - Reglas de código

4. **[.github/copilot-instructions.md](../.github/copilot-instructions.md)**
   - Versión resumida de AGENTS.md
   - Consulta de documentos comerciales

5. **[00_ARQUITECTURA.md](00_ARQUITECTURA.md)**
   - Arquitectura del sistema actual
   - Relaciones entre módulos
   - Decisiones técnicas

6. **[README.md](../README.md)** (Sections 3-18)
   - Mapa de carpetas
   - Cómo funciona por dentro (técnico)
   - Contenidos y campos
   - Base de datos (Prisma)
   - Receta modular para nuevas features
   - Pruebas y despliegue

---

### 🔒 Administrador / Seguridad

1. **[GUIA_DOCUMENTOS_COMERCIALES.md](GUIA_DOCUMENTOS_COMERCIALES.md)**
   - Privacidad de documentación empresarial
   - Reglas de consulta de dossiers
   - Qué NO debe exponerse públicamente

2. **[ESTRATEGIA_WOOD_ORIGEN.md](ESTRATEGIA_WOOD_ORIGEN.md)** (Secciones 29-31)
   - Seguridad y privacidad (implementación)
   - Compatibilidad con Vercel

3. **[README.md](../README.md)** (Section 11)
   - Seguridad y privacidad

4. **[.gitignore](../.gitignore)**
   - Qué se protege contra Git

---

## 📖 Documentación Completa (por tema)

### Visión y Estrategia

| Documento | Contenido | Leer cuando... |
|-----------|-----------|----------------|
| **[ESTRATEGIA_WOOD_ORIGEN.md](ESTRATEGIA_WOOD_ORIGEN.md)** | 36 secciones de visión integral | Necesitas entender qué es WOOD ORIGEN y adónde va |
| **[PLAN_IMPLEMENTACION.md](PLAN_IMPLEMENTACION.md)** | Roadmap de 7 fases con checklists | Necesitas saber en qué fase estamos y qué toca |
| **[04_ROADMAP.md](04_ROADMAP.md)** | Roadmap técnico anterior (referencia) | Consultar decisiones técnicas pasadas |

### Privacidad y Documentación Empresarial

| Documento | Contenido | Leer cuando... |
|-----------|-----------|----------------|
| **[GUIA_DOCUMENTOS_COMERCIALES.md](GUIA_DOCUMENTOS_COMERCIALES.md)** | 5 dossiers empresariales, cómo consultarlos | Vas a desarrollar categoría/producto/servicio |
| **[AGENTS.md](../AGENTS.md)** | Sección "Consulta de documentos comerciales" | Necesitas recordar orden de prioridad de dossiers |
| **[.gitignore](../.gitignore)** | Archivos protegidos | Configurar privacidad en nuevo repositorio |

### Arquitectura Técnica

| Documento | Contenido | Leer cuando... |
|-----------|-----------|----------------|
| **[00_ARQUITECTURA.md](00_ARQUITECTURA.md)** | Arquitectura del sistema, decisiones técnicas | Necesitas entender cómo está organizado el código |
| **[AGENTS.md](../AGENTS.md)** | Reglas técnicas permanentes del proyecto | Vas a escribir código o revisar pull requests |
| **[.github/copilot-instructions.md](../.github/copilot-instructions.md)** | Versión resumida para IAs | Usas GitHub Copilot o Codex |
| **[README.md](../README.md)** | Guía técnica completa | Necesitas aprender cómo funciona todo |

### Gestión de Contenidos

| Documento | Contenido | Leer cuando... |
|-----------|-----------|----------------|
| **[README.md](../README.md)** (Sección 8) | Contenidos y campos de cada tipo | Vas a gestionar productos, servicios, etc. |
| **[05_MIGRACION_MITALLER.md](05_MIGRACION_MITALLER.md)** | Migración de datos desde otros sistemas | Importas datos de ChatGPT o Excel |

### Base de Datos

| Documento | Contenido | Leer cuando... |
|-----------|-----------|----------------|
| **[PRISMA.md](PRISMA.md)** | Guía de uso de Prisma | Necesitas trabajar con la base de datos |
| **[README.md](../README.md)** (Sección 13) | Pasar a base de datos | Pasas de mock data a PostgreSQL |

### APIs y Integración

| Documento | Contenido | Leer cuando... |
|-----------|-----------|----------------|
| **[API.md](API.md)** | Rutas y endpoints disponibles | Integras sistemas externos o desarrollas features |
| **[README.md](../README.md)** (Sección 10) | Solicitudes de clientes | Trabajas con formularios y presupuestos |

### Deployment

| Documento | Contenido | Leer cuando... |
|-----------|-----------|----------------|
| **[02_PRODUCCION_VERCEL.md](02_PRODUCCION_VERCEL.md)** | Producción en Vercel | Despliegas a producción |
| **[README.md](../README.md)** (Sección 18) | Publicar la web en internet | Configuras el deploy por primera vez |

---

## 🗂️ Ubicación de Documentos

```
wood-origen/
├─ docs/
│  ├─ INDEX.md ← ESTÁS AQUÍ
│  ├─ ESTRATEGIA_WOOD_ORIGEN.md ← Estrategia integral (LEE PRIMERO)
│  ├─ PLAN_IMPLEMENTACION.md ← Roadmap de fases (LEE SEGUNDO)
│  ├─ GUIA_DOCUMENTOS_COMERCIALES.md ← Privacidad de dossiers
│  │
│  ├─ referencias/ (PRIVADO - no en Git)
│  │  ├─ WOOD_ORIGEN_Dossier_Web_V3_Visual.pdf
│  │  ├─ Wood_Origen_Express_Dossier_Comercial.pdf
│  │  ├─ Wood_Origen_Web_Enero_2027_Prediseño_Visual.pdf
│  │  ├─ Wood_Origen_Dossier_Web_V2.pdf
│  │  └─ Wood_Origen_Central_Compras_V01.xlsx
│  │
│  ├─ 00_ARQUITECTURA.md
│  ├─ 02_PRODUCCION_VERCEL.md
│  ├─ 04_ROADMAP.md
│  ├─ 05_MIGRACION_MITALLER.md
│  ├─ API.md
│  └─ PRISMA.md
│
├─ AGENTS.md ← Reglas técnicas (siempre disponible)
├─ .github/copilot-instructions.md ← Para GitHub Copilot
├─ README.md ← Guía oficial del proyecto
└─ ...
```

---

## 🔍 Cómo Buscar

¿Necesitas información sobre...?

### Productos y Catálogo

→ **[ESTRATEGIA_WOOD_ORIGEN.md](ESTRATEGIA_WOOD_ORIGEN.md)** (Secciones 4-14)
  - Estructura de la web comercial
  - Catálogos de tarimas, revestimientos, pérgolas, vallas, etc.
  - Ficha universal de producto
  - Acabados y muestras
  - Calculadoras comerciales

### Mi Taller (Backoffice)

→ **[ESTRATEGIA_WOOD_ORIGEN.md](ESTRATEGIA_WOOD_ORIGEN.md)** (Secciones 15-25)
  - Estructura de módulos
  - Gestión de materiales
  - Clientes y oportunidades
  - Presupuestos y trabajos
  - Gestión económica

### Wood Lab (Conocimiento Público)

→ **[ESTRATEGIA_WOOD_ORIGEN.md](ESTRATEGIA_WOOD_ORIGEN.md)** (Sección 25)
  - Áreas: Biblioteca, Comparador, Laboratorio, Mantenimiento, Sistemas, Guías

### Seguridad y Privacidad

→ **[ESTRATEGIA_WOOD_ORIGEN.md](ESTRATEGIA_WOOD_ORIGEN.md)** (Secciones 29-31)
→ **[GUIA_DOCUMENTOS_COMERCIALES.md](GUIA_DOCUMENTOS_COMERCIALES.md)**

### Componentes UI y Diseño

→ **[README.md](../README.md)** (Sección 7)
→ **[AGENTS.md](../AGENTS.md)** (Sección "Estructura modular")

### Base de Datos

→ **[PRISMA.md](PRISMA.md)**
→ **[00_ARQUITECTURA.md](00_ARQUITECTURA.md)** (Sección "Arquitectura de datos")

---

## ⏱️ Tiempo de Lectura Estimado

| Documento | Lectura | Estudio Profundo |
|-----------|---------|-----------------|
| **ESTRATEGIA_WOOD_ORIGEN.md** | 30 min | 2 horas |
| **PLAN_IMPLEMENTACION.md** | 20 min | 1 hora |
| **GUIA_DOCUMENTOS_COMERCIALES.md** | 10 min | 30 min |
| **README.md** | 20 min | 2 horas |
| **AGENTS.md** | 15 min | 1 hora |
| **00_ARQUITECTURA.md** | 15 min | 1 hora |

---

## 🚀 Próximos Pasos

### Si vas a comenzar Fase 1 (Auditoría):

1. Lee **[PLAN_IMPLEMENTACION.md](PLAN_IMPLEMENTACION.md)** sección "FASE 1"
2. Ejecuta: `npm run typecheck && npm test && npm run build`
3. Crea: `docs/DIAGNÓSTICO_FASE_1.md` (siguiendo checklist)
4. Crea: `docs/AUDITORÍA_SEGURIDAD.md` (siguiendo checklist)

### Si vas a implementar una feature:

1. Consulta **[ESTRATEGIA_WOOD_ORIGEN.md](ESTRATEGIA_WOOD_ORIGEN.md)** (qué debe hacer)
2. Consulta **[PLAN_IMPLEMENTACION.md](PLAN_IMPLEMENTACION.md)** (en qué fase estamos)
3. Consulta **[GUIA_DOCUMENTOS_COMERCIALES.md](GUIA_DOCUMENTOS_COMERCIALES.md)** (si es producto/categoría)
4. Sigue **[AGENTS.md](../AGENTS.md)** (reglas técnicas)
5. Implementa con arquitectura modular
6. Actualiza **[README.md](../README.md)**

---

## 📞 Preguntas Frecuentes

**P: ¿Dónde está la estrategia comercial?**  
R: [ESTRATEGIA_WOOD_ORIGEN.md](ESTRATEGIA_WOOD_ORIGEN.md)

**P: ¿Cuál es el roadmap de desarrollo?**  
R: [PLAN_IMPLEMENTACION.md](PLAN_IMPLEMENTACION.md)

**P: ¿Qué reglas debo seguir al escribir código?**  
R: [AGENTS.md](../AGENTS.md)

**P: ¿Cómo consulto los dossiers empresariales?**  
R: [GUIA_DOCUMENTOS_COMERCIALES.md](GUIA_DOCUMENTOS_COMERCIALES.md)

**P: ¿Cuál es la arquitectura técnica?**  
R: [00_ARQUITECTURA.md](00_ARQUITECTURA.md)

**P: ¿Cómo funciona la base de datos?**  
R: [PRISMA.md](PRISMA.md)

**P: ¿Cuáles son los endpoints API disponibles?**  
R: [API.md](API.md)

---

**Última actualización:** 3 de Diciembre de 2026  
**Versión:** 1.0
