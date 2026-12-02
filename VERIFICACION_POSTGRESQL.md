# Verificación de PostgreSQL en Vercel

**Objetivo:** Confirmar que la conexión a Neon PostgreSQL funciona correctamente en Vercel.

## 1. Verificar que Neon está conectado en Vercel

### Desde el dashboard de Vercel:
1. Ve a https://vercel.com/dashboard
2. Selecciona el proyecto **wood-origen**
3. Ve a **Settings** → **Environment Variables**
4. Busca `DATABASE_URL` - debe contener algo como:
   ```
   postgresql://[user]:[password]@ep-[id].neon.tech/woodorigen
   ```

Si NO existe, crea la variable:
- Nombre: `DATABASE_URL`
- Valor: (copia desde Neon → Connection String → Prisma)
- Environments: Production (y/o Preview)

### Desde Neon:
1. Ve a https://console.neon.tech
2. Selecciona el proyecto **WOOD ORIGEN**
3. Ve a **Connection String**
4. Copia la URL de **Prisma** (incluye `?sslmode=require`)

## 2. Después del primer deploy con PostgreSQL

Una vez que Vercel desplegue con PostgreSQL:

### a) Ejecutar migraciones
En la terminal de Vercel o localmente con `DATABASE_URL` apuntando a Neon:
```bash
DATABASE_URL="postgresql://..." npm run db:push
```

Esto crea las tablas (ContentRecord, RequestRecord, MediaAsset, etc.) en Neon.

### b) Cargar datos seed (opcional)
Si quieres datos iniciales:
```bash
DATABASE_URL="postgresql://..." npm run db:seed
```

Esto llena las tablas con materiales, servicios y proyectos de demo.

### c) Verificar que la web funciona
1. Ve a https://wood-origen.vercel.app (o tu URL de Vercel)
2. Navega a:
   - **Productos** (debe mostrar: Iroko, Pino Autoclave, Castaño, etc.)
   - **Servicios** (debe mostrar: Restauración, Pérgolas, etc.)
   - **Contacto** (debe funcionar el formulario)
3. Ve a **/admin/login**
   - Email: `admin@woodorigen.local` (desde ADMIN_EMAIL)
   - Contraseña: (desde ADMIN_PASSWORD en variables de Vercel)
4. Si accedes, significa que la sesión y BD funcionan

## 3. Verificación de persistencia

### Desde el admin:
1. Crea un nuevo producto (nombre: "Test PostgreSQL")
2. Guarda como borrador
3. Cierra sesión
4. Espera 1 minuto
5. Vuelve a entrar al admin
6. Busca "Test PostgreSQL" en productos
7. Si está ahí → **persistencia confirmada** ✅

### Desde la BD (Neon):
1. Ve a https://console.neon.tech → SQL Editor
2. Ejecuta:
   ```sql
   SELECT collection, COUNT(*) FROM "ContentRecord" GROUP BY collection;
   ```
3. Deberías ver filas con counts (products, services, projects, etc.)

## 4. Qué NO debe pasar en PostgreSQL en Vercel

- ❌ Tablas no deben estar vacías después de seed
- ❌ Datos deberían persistir entre redeploys
- ❌ Errores de conexión en logs de Vercel
- ❌ Error "No Output Directory named "public" found" (ya fijado con vercel.json)

## 5. Troubleshooting

| Problema | Causa | Solución |
|---|---|---|
| "Database connection refused" | DATABASE_URL no está configurada o es inválida | Revisa Environment Variables en Vercel |
| "Cannot find module @prisma/client" | Build incompleto | Ejecuta `npm install` antes de deploy |
| Tablas no existen | `db:push` no se ejecutó | Ejecuta `npm run db:push` manualmente |
| Datos vacíos después de seed | Seed falló silenciosamente | Revisa logs de deploy en Vercel |

## 6. Cambios en este deploy

- ✅ **vercel.json:** Especifica `outputDirectory: .next` (fix para error original)
- ✅ **Environment variables:** DATABASE_PROVIDER=postgresql, DATA_PROVIDER=prisma
- ✅ **.env.local:** Configurado para dev local (SQLite)

## 7. Próximos pasos

Una vez verificado:
1. ✅ Crear BD vacía en Neon (sin seed)
2. ✅ Verificar que el admin funciona
3. ✅ Preparar importador Excel (Fase 2)
4. ✅ Integrar Mi Taller (Fase 3)

---

**Estado:** PostgreSQL está configurado en código. Necesita verificación manual en Vercel.

**Tu rol:** 
1. Hacer push desde VS Code
2. Esperar deploy de Vercel
3. Seguir esta verificación
4. Reportar resultados
