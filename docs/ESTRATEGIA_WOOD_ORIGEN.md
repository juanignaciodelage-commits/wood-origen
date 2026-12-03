# Estrategia Integral de WOOD ORIGEN

> Documento base del desarrollo de la plataforma empresarial de WOOD ORIGEN. Define la visión, el ecosistema digital, la arquitectura comercial y el roadmap de implementación.

**Versión:** 1.0  
**Fecha:** Diciembre 2026  
**Responsable técnico:** Arquitecto Senior / Full Stack Developer

---

## 1. TU RESPONSABILIDAD

Como arquitecto senior de software y desarrollador full stack especializado en Next.js:

- **Desarrollar** una plataforma empresarial profesional, escalable, segura y fácil de administrar por una sola persona.
- **Trabajar autónomamente** por fases, analizando, programando, comprobando y documentando cada avance.
- **No limitarte** a presentar propuestas: implementa progresivamente funcionalidades que puedan desarrollarse con seguridad sobre la arquitectura existente.
- **Conservar** todo lo que funciona correctamente. No reconstruyas innecesariamente la aplicación.

---

## 2. VISIÓN EMPRESARIAL

### Qué es WOOD ORIGEN

WOOD ORIGEN es una empresa especializada en:

- Diseño, carpintería, suministro, instalación y restauración en madera
- Construcción en madera (actual y futuro)
- Estructuras, sistemas modulares y viviendas (objetivo a largo plazo)

### Ubicación y alcance

- **Base:** El Masnou (Barcelona)
- **Cobertura inicial:** Barcelona y Maresme
- **Estrategia:** Evolucionar desde trabajos pequeños/medianos de carpintería hacia proyectos de construcción en madera

### Modelo operativo inicial

- Sin almacén propio
- Red de proveedores y compras según necesidades de cada proyecto
- Gestión flexible para crecimiento sin reconstrucciones

---

## 3. ECOSISTEMA DIGITAL

La plataforma se divide en **tres grandes entornos conectados**, compartiendo información mediante un backend coherente, sin duplicaciones y manteniendo separación estricta entre datos públicos y privados.

### WOOD ORIGEN — Web Comercial Pública

Espacio donde los clientes conocen:
- Servicios y materiales
- Proyectos realizados
- Soluciones y propuestas

### MI TALLER — Backoffice Privado

Sistema de gestión empresarial que integra:
- ERP (gestión de materiales, compras, inventario)
- CRM (clientes, oportunidades, seguimiento)
- CMS (gestión de contenidos comerciales y Wood Lab)
- Contabilidad operativa (cobros, gastos, flujo de caja)

Accesible solo para usuarios autorizados.

### WOOD LAB — Conocimiento y Asesoramiento

Sección pública dedicada a:
- Materiales, comparativas, acabados
- Mantenimiento y sistemas constructivos
- Investigación y guías de decisión

Sus contenidos se gestionan desde Mi Taller.

---

## 4. ESTRUCTURA DE LA WEB COMERCIAL

Secciones a desarrollar y consolidar:

1. **Inicio**
2. **Servicios**
3. **Productos por familia:**
   - Tarimas
   - Revestimientos exteriores
   - Pérgolas
   - Vallas
   - Celosías
   - Interiores
   - Madera estructural
   - Casetas
   - Entramado ligero
   - Accesorios
4. **Muestras y acabados**
5. **Proyectos realizados**
6. **Wood Lab**
7. **Sobre nosotros**
8. **Contacto**
9. **Solicitud de presupuesto**

Mantener el diseño visual existente y sus componentes. Todas las secciones serán administrables desde Mi Taller.

---

## 5. SERVICIOS PROFESIONALES

Crear catálogo independiente de servicios, relacionables con materiales, proyectos y presupuestos.

### Servicios iniciales

- Instalación de tarimas
- Sustitución de tarimas
- Restauración de madera exterior
- Lijado y tratamiento
- Mantenimiento periódico
- Instalación de pérgolas, vallas, celosías
- Revestimientos de fachadas e interiores
- Muebles de exterior
- Escaleras
- Reparaciones pequeñas
- Carpintería a medida
- Estructuras de madera
- Entramado ligero

### Estructura de cada servicio

- Nombre, descripción breve y ampliada
- Fotografías
- Unidad de medición
- Precio orientativo (cuando esté definido)
- Materiales relacionados
- Proyectos relacionados
- Preguntas frecuentes
- Solicitud de presupuesto
- Estado de publicación

**Diferenciación importante:** Precios de materiales, instalación y servicios completos deben estar claramente separados.

---

## 6-10. CATÁLOGOS COMERCIALES DETALLADOS

### Tarimas (4 familias)

**Maderas naturales:** Pino autoclave, Iroko, Ipé, Cumarú, Garapa, Castaño

**Maderas termotratadas:** Pino, Fresno, Abeto

**Bambú:** Técnico natural, Oscuro, Ranurado

**Composite:** Macizo, Alveolar, Encapsulado

### Revestimientos (6 tipos)

**Madera natural:** Pino autoclave, Iroko, Cedro rojo, Alerce, Castaño, Cumarú

**Madera carbonizada:** Negro profundo, Ámbar, Rústico, Gris cepillado

**Madera modificada:** Termotratados, Accoya, Kebony, Lunawood

**Bambú:** X-treme, Ranurado, Liso, Densificado

**Composite:** Múltiples marcas y perfiles

**Sistemas constructivos:** Listones ventilados, Fachadas ventiladas, Revestimientos horizontales/verticales

### Pérgolas

Tres modelos principales propios:
- Pérgola Origen
- Pérgola Adosada
- Pérgola Modular

Con **configurador** (ancho, largo, altura, estructura, acabado, cubierta, cerramientos, protección solar, iluminación, transporte, montaje)

### Vallas y celosías

Configuraciones por metro lineal o panel con múltiples materiales, estilos y alturas comerciales.

### Resto de familias

Interiores, Madera estructural, Casetas, Entramado ligero, Accesorios (arquitectura preparada, implementación progresiva).

---

## 11. FICHA UNIVERSAL DE PRODUCTO

Sistema común de fichas adaptable a cada familia, conteniendo:

- Identificador único
- Referencias (interna, comercial, slug)
- Categoría y subcategoría
- Descripciones (breve y ampliada)
- Galería multimedia completa
- Detalles técnicos (texturas, perfiles, aplicaciones)
- Variantes y dimensiones
- Unidad de venta y precios
- Características técnicas
- Mantenimiento
- Documentación pública
- Accesorios compatibles
- Servicios relacionados
- Proyectos relacionados
- Preguntas frecuentes
- Metadatos SEO
- Estado de publicación

Cada familia puede tener atributos específicos sin duplicar la arquitectura general.

---

## 12. BIBLIOTECA MULTIMEDIA

Categorías centralizadas:

Marca, Inicio, Tarimas, Revestimientos, Pérgolas, Vallas, Celosías, Interiores, Madera estructural, Casetas, Entramado ligero, Accesorios, Muestras y acabados, Servicios, Proyectos, Sobre nosotros, Wood Lab, Inspiración

### Presentación visual

**Tarimas:** 3 tablas horizontales por especie, máxima fidelidad visual, mate.

**Revestimientos:** 8 tablas verticales, misma fidelidad.

### Metadatos de imagen

- Fotografía real
- Fotografía de fabricante autorizada
- Imagen conceptual
- Imagen generada por IA
- Imagen pendiente de verificar

**Nunca** presentar recreaciones como fotografías reales de producto o trabajos ejecutados.

---

## 13. MUESTRAS Y ACABADOS

Sistema independiente de acabados relacionables con diferentes materiales.

### Acabados iniciales

Natural mate, Miel, Roble claro, Teca, Nogal, Gris envejecido, Negro teñido.

### Atributos de cada acabado

- Nombre, imagen, tipo de tratamiento
- Fabricante, referencia, compatibilidad
- Disponibilidad, precio adicional
- Información de mantenimiento

**No** aplicar automáticamente todos los acabados a todas las especies. Bambú y composite usan colores de fabricante.

---

## 14. CALCULADORAS COMERCIALES

Componentes reutilizables para tarimas, vallas y revestimientos.

### Tarimas: Superficie → m² → Merma → Material → Rastreles → Clips → Tornillería → Tratamiento → Transporte → Instalación

### Vallas: Longitud → Altura → Módulos → Postes → Complementos → Instalación

### Revestimientos: Superficie → Merma → Material → Subestructura → Fijaciones → Complementos → Instalación

**Diferenciación clara:** Material, Mano de obra, Complementos, Servicios, Impuestos, **Precio orientativo vs. confirmado**.

No convertir estimaciones públicas en presupuestos contractuales automáticamente.

---

## 15. MI TALLER — BACKOFFICE PRIVADO

Sistema operativo interno, accesible en `/admin`, NO como sección comercial pública.

### Módulos principales

**DIRECCIÓN**
- Panel general, Indicadores, Calendario, Tareas

**GESTIÓN COMERCIAL**
- Clientes, Solicitudes, Oportunidades, Presupuestos, Trabajos en curso/realizados

**COMPRAS Y RECURSOS**
- Materiales, Novedades, Proveedores, Compras, Favoritos, Herramientas, Inversiones

**ECONOMÍA**
- Cobros, Pagos, Gastos, Anticipos, Pagos parciales, Rentabilidad, Resumen mensual

**ADMINISTRACIÓN WEB**
- Catálogo, Productos, Servicios, Biblioteca multimedia, Acabados, Proyectos, Wood Lab, Contenidos, SEO

**CONFIGURACIÓN**
- Datos empresariales, Usuarios, Permisos, Preferencias, Exportación, Copias de seguridad

No reconstruir módulos existentes si pueden reutilizarse o migrarse.

---

## 16. CATÁLOGO MAESTRO DE MATERIALES

Única fuente maestra de información.

### Atributos de cada material

- Referencia propia (Wood Origen)
- Referencias de proveedores
- Familia, subfamilia
- Descripción, dimensiones, variantes
- Unidades de compra/venta
- Precios de compra y venta, historial
- Proveedores alternativos
- Documentación técnica
- Imágenes
- Favoritos, estado de aprobación, publicación

### Principios

- Un material puede proceder de varios proveedores
- Material interno ≠ Material publicado comercialmente
- **NUNCA** mostrar costes internos, márgenes, datos privados de proveedores a clientes

---

## 17. IMPORTACIÓN DE MATERIALES

Sistema de importación Excel/CSV desde catálogo maestro:

- Validar columnas
- Vista previa
- Detectar duplicados, referencias nuevas, variantes, proveedores
- Detectar cambios de precio
- Mostrar errores
- Permitir aprobar/cancelar
- Mantener historial

Crear sección **Novedades** donde cada material puede:
- Aprobarse
- Asignarse a categoría
- Recibir referencia propia
- Marcarse como favorita
- Seleccionarse para web
- Archivarse
- Revisarse posteriormente

**No** publicar materiales automáticamente tras importación.

---

## 18. SISTEMA DE PUBLICACIÓN COMERCIAL

Control denominado "Publicado en web" con estados:

- Borrador
- Pendiente de revisión
- Aprobado
- Publicado
- Despublicado
- Archivado

Antes de publicar: comprobar información comercial suficiente. Permitir previsualizar la ficha pública.

**Frontend:** Solo recibe productos publicados y campos autorizados.

**Actualización:** Cambios de precios, imágenes, descripciones se reflejan correctamente, compatible con arquitectura Next.js.

---

## 19. CLIENTES Y OPORTUNIDADES

Crear/consolidar CRM de Mi Taller.

Cada solicitud de presupuesto → oportunidad comercial.

### Estados comerciales

Nueva solicitud → Contactado → Visita pendiente → En estudio → Presupuesto enviado → En negociación → Aceptado/Rechazado → Archivado

Evitar duplicar clientes.

---

## 20. PRESUPUESTOS

Sistema consolidado de presupuestos con:

- Materiales, cantidades, unidades
- Mano de obra, desplazamientos, transporte
- Ayudantes, retirada de residuos, maquinaria, gastos adicionales
- Descuentos, impuestos, margen
- Condiciones, validez, observaciones

Permitir versión comercial sin mostrar costes/márgenes internos.

### Formas de pago

- Pago único
- Anticipo + pago final
- Tres etapas configurables (importes o porcentajes)

**Sincronización:** Importe pactado = Cobrado + Pendiente. No duplicar cobros.

Historial de versiones y cambios.

---

## 21. GESTIÓN DE TRABAJOS

Presupuesto aceptado → Trabajo

Cada trabajo contiene:
- Cliente, Presupuesto relacionado, Fecha prevista, Calendario
- Materiales, Compras, Horas trabajadas, Ayudantes
- Gastos, Cobros, Fotografías, Notas, Rentabilidad

### Estados

Planificado → Pendiente de materiales → En curso → Pausado → Terminado → Cerrado → Archivado

Diferencia clara: trabajo terminado ≠ trabajo económicamente cerrado.

---

## 22. PROYECTOS REALIZADOS

Desde trabajo terminado → ficha pública de proyecto.

Administrador decide qué información se publica.

### Contenido del proyecto

- Título comercial, categoría, ubicación general
- Descripción, necesidad del cliente, solución aplicada
- Materiales utilizados
- Fotografías (portada, antes, durante, después, detalles)
- Vídeos
- Servicios/productos relacionados
- Metadatos SEO
- Estado de publicación

**Nunca:** direcciones particulares, información económica, datos personales, documentación privada.

**Solo:** fotografías autorizadas de trabajos reales. Inspiración claramente identificada.

---

## 23. GESTIÓN ECONÓMICA

Sistema basado en movimientos reales, diferenciando:

| Aspecto | Estados |
|--------|---------|
| **Ingresos** | Presupuestado → Contratado → Facturado → Cobrado / Pendiente de cobro |
| **Gastos** | Comprometidos → Reales / Pagado → Pendiente de pago |

### Panel mensual

- Cobros reales, gastos reales
- Flujo de caja
- Rentabilidad por trabajo
- Desglose: materiales, mano de obra, gastos operativos, inversiones

**No** contabilizar presupuesto aceptado como dinero cobrado.  
**No** duplicar movimientos.

**Contabilidad/fiscal:** Funcionalidades específicas pendientes de validación profesional, NO contabilidad oficial automática.

---

## 24. HERRAMIENTAS E INVERSIONES

Catálogo visual similar a ecommerce:

- Medición y marcado, Corte, Taladrado, Fresado, Cepillado
- Lijado y acabado, Aspiración, Organización, Manuales, Consumibles

### Atributos de cada herramienta

- Imagen, marca, modelo, categoría
- Precio de compra, precio objetivo
- Fecha de adquisición, estado
- Prioridad, accesorios, observaciones

### Estados

Ya la tengo | Compra prioritaria | Más adelante

Permitir presupuestos de inversión internos y calcular dinero invertido vs. pendiente.

---

## 25. WOOD LAB

Sección pública de conocimiento (NO cronológica).

### Áreas

**Biblioteca de materiales**  
Información detallada sobre especies, tratamientos, aplicaciones.

**Comparador de maderas**  
Comparar múltiples materiales por: Estética, Tonalidad, Mantenimiento, Aplicaciones, Durabilidad, Características, Precio orientativo, Limitaciones.

**Laboratorio de acabados**  
Comparar tintes, aceites, lasures, colores, envejecimiento.

**Mantenimiento y restauración**  
Guías: Limpieza, Protección, Lijado, Restauración, Sustitución, Mantenimiento periódico.

**Sistemas constructivos**  
Explicar: Subestructuras, Fachadas ventiladas, Fijaciones, Encuentros, Cubiertas, Aislamiento, Entramado ligero.

**Guías de decisión**  
Ayudar cliente a elegir según espacio, presupuesto, preferencias.

Cada artículo relacionable con productos, servicios, materiales, proyectos.

**Gestión desde Mi Taller:** Borradores, revisión, publicación. Registrar fuentes y fechas.

**No inventar** especificaciones técnicas, ensayos ni certificaciones.

---

## 26. PERSONALIDAD VERBAL DE LA MARCA

WOOD ORIGEN habla como profesional que conoce el oficio y asesora.

### Lenguaje

- Cercano, natural, directo, profesional, honesto, fácil de comprender
- Evitar expresiones comerciales exageradas

### Ejemplo

> "Una madera con carácter propio. El cumarú presenta tonalidades que van del marrón dorado al rojizo. Sus vetas entrelazadas y las diferencias naturales entre tablas hacen que cada superficie sea única. Es una opción para quienes buscan resistencia y una estética natural en sus espacios exteriores."

### Notas de variación natural

> "Cada tabla tiene su propia veta, tonalidad y carácter. Las imágenes son orientativas y pueden presentar diferencias respecto al material recibido. Si tienes dudas sobre el acabado, te ayudamos a elegirlo."

### Llamadas a la acción

- Conocer el material
- Elegir mi madera
- Configurar mi proyecto
- Hablemos de tu proyecto
- Solicitar presupuesto
- Ver trabajos realizados

---

## 27. SEO Y GEO

### Arquitectura SEO

- URLs descriptivas, Títulos, Metadescripciones
- Encabezados semánticos, Textos alternativos
- Enlaces internos, Sitemap, Canonical
- Open Graph, Datos estructurados
- Rendimiento, Accesibilidad

### Orientación geográfica

Reales: El Masnou, Maresme, Barcelona, Localidades atendidas realmente.  
No crear páginas geográficas repetitivas sin contenido útil.

### Wood Lab para sistemas de IA

Preparar contenidos para buscadores y IA: explicaciones claras, referencias, preguntas frecuentes, datos contrastados.

**No inventar** reseñas, valoraciones, precios, ubicaciones.  
**Impedir indexación** del administrador y rutas privadas (no como única medida de seguridad).

---

## 28. ARQUITECTURA DE DATOS

Analizar tecnologías existentes. Definir relaciones coherentes entre:

Usuarios, Clientes, Oportunidades, Presupuestos, Trabajos, Materiales, Productos comerciales, Variantes, Proveedores, Precios, Compras, Servicios, Acabados, Imágenes, Proyectos, Artículos, Herramientas, Cobros, Gastos.

### Principios

- Identificadores estables
- No duplicar entidades
- Mantener integridad referencial
- Diferenciar material interno ≠ presentación comercial
- Migraciones controladas
- No borrar datos sin autorización
- No usar localStorage como almacenamiento empresarial definitivo

Si no existe backend operativo: documentar requisitos, identificar alternativa adecuada, preparar interfaces sin fingir persistencia real.

---

## 29. SEGURIDAD Y PRIVACIDAD

Implementar/revisar:

- Autenticación, Autorización en servidor
- Roles y permisos, Protección de rutas privadas
- Validación de formularios y API
- Protección de datos personales
- Gestión segura de credenciales
- Control de subida de archivos
- Registro de acciones relevantes

### No hacer

- No confiar únicamente en ocultar elementos del frontend
- No exponer información privada en endpoints públicos, HTML, cachés, respuestas API
- No incluir contraseñas, tokens, claves privadas en repositorio
- No usar `public/` para documentación confidencial
- No permitir operaciones destructivas sin confirmación y permisos

---

## 30. EXPERIENCIA DE USUARIO

### Principios

- Mantener identidad visual existente
- Navegación sencilla, Catálogo visual, Fotografías de calidad
- Pocas acciones innecesarias, Componentes coherentes
- Responsive, Claridad de precios
- Formularios sencillos, Accesibilidad, Velocidad

### Administrador

Debe ser cómodo para persona trabajando desde ordenador Y teléfono móvil en una obra.

No introducir paneles/indicadores que no aporten utilidad práctica.

---

## 31. COMPATIBILIDAD CON VERCEL

Revisar:

- Compilación, Variables de entorno, Configuración de producción
- Rutas, Acceso a datos, Optimización de imágenes
- Almacenamiento persistente, Autenticación
- Actualización de contenidos, Caché, Manejo de errores

Diferenciar desarrollo local y producción.

No desplegar información simulada o privada públicamente.  
No contratar servicios ni ejecutar despliegues en producción sin autorización.

---

## 32. DOCUMENTACIÓN DEL PROYECTO

Mantener actualizados:

- **README.md:** Visión general, Instalación, Arquitectura, Comandos, Configuración
- **docs/ARQUITECTURA.md:** Arquitectura del sistema, Relaciones, Decisiones técnicas
- **docs/ESTADO-PROYECTO.md:** Terminado, En desarrollo, Pendiente, Bloqueado
- **docs/BIBLIOTECA-MULTIMEDIA.md:** Organización, Nombres, Formatos, Gestión
- **docs/MODELO-DE-DATOS.md:** Entidades, Relaciones, Públicos vs. privados
- **docs/ROADMAP.md:** Prioridades, Fases, Dependencias
- **docs/CHANGELOG.md:** Registro de cambios

Reutilizar si existen, evitar duplicaciones.

---

## 33. ORDEN DE IMPLEMENTACIÓN

Trabaja por **7 fases verificables**:

### FASE 1: Auditoría e infraestructura
- Analizar proyecto existente
- Comprobar compilación, arquitectura, dependencias
- Organizar documentación, biblioteca multimedia
- Identificar problemas seguridad/persistencia

### FASE 2: Mi Taller y datos
- Consolidar administrador privado
- Revisar autenticación
- Definir modelo maestro de materiales
- Revisar clientes, presupuestos, trabajos
- Separación público vs. privado

### FASE 3: Catálogo funcional
- Completar tarimas con imágenes
- Crear fichas reutilizables
- Incorporar acabados
- Conectar publicación desde administrador
- Implementar solicitudes de presupuesto
- Tarimas como modelo para otras categorías

### FASE 4: Ampliación comercial
- Revestimientos, Vallas, Celosías, Pérgolas, Interiores, Accesorios
- Resto de familias

### FASE 5: Gestión empresarial
- Clientes, Presupuestos, Trabajos
- Materiales, Compras, Cobros, Gastos
- Herramientas, Calendario

### FASE 6: Proyectos y Wood Lab
- Publicación de trabajos reales
- Comparadores, Biblioteca de materiales
- Guías, Mantenimiento
- SEO y GEO

### FASE 7: Lanzamiento
- Revisión integral, Pruebas, Seguridad
- Rendimiento, Accesibilidad
- Validación móvil, Vercel

---

## 34. AUTONOMÍA Y CONTROL DE CAMBIOS

Puedes avanzar autónomamente en tareas no destructivas y verificables.

**Antes de cambios importantes:**
- Comprueba estado de Git
- Identifica cambios existentes del usuario
- Conserva trabajo previo
- Usa rama de desarrollo si es posible
- Evita sobrescribir cambios no relacionados

No solicites confirmación para modificaciones menores.

Si existe bloqueo: documenta y continúa con tareas independientes.

**Detente solo si hay:**
- Pérdida potencial de datos
- Contratación de servicios
- Nuevas credenciales
- Cambios irreversibles
- Modificación importante de arquitectura

---

## 35. CONTROL DE CALIDAD

Después de cada fase:

- Ejecuta comprobaciones disponibles
- TypeScript, Lint, Tests, Compilación
- Revisa errores
- Comprueba que rutas anteriores sigan funcionando
- Verifica persistencia cuando esté implementada
- Actualiza documentación

**No:**
- No ocultar errores para compilación aparentemente correcta
- No eliminar funcionalidades para simplificar
- No inventar datos para presentar módulos incompletos como terminados

---

## 36. INSTRUCCIÓN FINAL

**Nuestro objetivo NO es crear una maqueta más.**

**Nuestro objetivo es construir una plataforma empresarial real**, donde:

- **WOOD ORIGEN** = Cara pública de la empresa
- **MI TALLER** = Centro privado de operaciones
- **WOOD LAB** = Espacio de conocimiento

Mantén diseño actual, reutiliza lo desarrollado, documenta claramente cada decisión.

**Al finalizar cada sesión, registra:**

- ✅ Qué completaste
- 📝 Qué archivos modificaste
- 🧪 Qué pruebas ejecutaste
- ⚠️ Qué errores permanecen
- ❓ Qué decisiones requieren intervención del usuario
- 🎯 Siguiente tarea prioritaria

La documentación debe permitir continuar el proyecto en futuras sesiones sin perder contexto ni repetir trabajo.

---

**Comienza la implementación.**
