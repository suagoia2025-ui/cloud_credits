# Despliegue — Cloud Credits Hub

Guía de arquitectura y variables de entorno para producción.

## ¿Supabase reemplaza a Railway?

**No del todo.** Supabase y Railway cubren capas distintas:

| Capa | Qué hace | Dónde desplegar |
|------|----------|-----------------|
| **Frontend** | Next.js UI, login, dashboard | **Vercel** (recomendado) |
| **Auth** | Usuarios, JWT, sesiones | **Supabase Auth** (incluido en Supabase) |
| **Base de datos** | PostgreSQL, RLS | **Supabase PostgreSQL** |
| **API FastAPI** | CRUD, dashboard scoped, validación JWT | **Railway** (u otro host) — **no corre en Supabase** |

### Stack recomendado (implementado)

```
Vercel (Next.js)  →  Railway (FastAPI)  →  Supabase (PostgreSQL + Auth)
```

Archivos de infra en el repo:

| Archivo | Propósito |
|---------|-----------|
| `backend/railway.toml` | Build target `production`, health `/health`, `run_prod.sh` |
| `backend/scripts/run_prod.sh` | Migración + uvicorn (**sin seed**) |
| `backend/scripts/run_dev.sh` | Migración + seed + uvicorn (Docker Compose local) |
| `backend/scripts/migrate_remote.sh` | Migración one-shot contra Supabase |

---

## 1. Supabase (Auth + PostgreSQL)

1. **Auth** → Email provider habilitado
2. **Authentication → Users** → crear usuarios (Auto Confirm en local)
3. **JWT Keys** — si usas **JWT Signing Keys** (migrado), configura `SUPABASE_URL` en Railway. Legacy secret solo aplica a tokens HS256 antiguos.
4. **Database → Connection string** → URI con SSL para Railway

### Migración one-shot (antes del primer deploy)

Desde tu máquina, con la URI de Supabase:

```bash
cd backend
DATABASE_URL='postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?sslmode=require' \
  sh scripts/migrate_remote.sh
```

O dentro de un contenedor temporal:

```bash
docker compose run --rm \
  -e DATABASE_URL='postgresql://...?sslmode=require' \
  api sh scripts/migrate_remote.sh
```

---

## 2. Railway (API FastAPI)

1. **New Project** → Deploy from GitHub repo
2. **Root directory:** `backend/`
3. Railway detecta `backend/railway.toml` automáticamente
4. **Build:** Dockerfile target `production` (sin seed demo)
5. **Variables de entorno** (Railway dashboard):

| Variable | Valor | Requerido |
|----------|--------|-----------|
| `DATABASE_URL` | Supabase Postgres URI con `?sslmode=require` | ✅ |
| `ALLOWED_ORIGINS` | URL Vercel (ej. `https://tu-app.vercel.app`) | ✅ |
| `AUTH_ENABLED` | `true` | ✅ |
| `SUPABASE_URL` | `https://<ref>.supabase.co` (JWKS / ES256) | ✅ si migraste JWT Signing Keys |
| `SUPABASE_JWT_SECRET` | Legacy JWT Secret (HS256) | opcional |
| `APP_ENV` | `production` | ✅ |
| `PORT` | Lo asigna Railway automáticamente | auto |

**Preview Vercel:** puedes usar orígenes múltiples separados por coma:

```env
ALLOWED_ORIGINS=https://tu-app.vercel.app,https://tu-app-git-main.vercel.app
```

6. **Health check:** `GET /health` → `{"status":"ok"}`

### Verificar API desplegada

```bash
curl https://tu-api.up.railway.app/health
curl -s -o /dev/null -w "%{http_code}" https://tu-api.up.railway.app/api/v1/dashboard
# → 401 (auth requerido)
```

---

## 3. Vercel (frontend)

1. Importar repo → framework **Next.js**
2. **Root directory:** `.` (raíz del monorepo)
3. **Variables de entorno** (Production):

| Variable | Valor |
|----------|--------|
| `NEXT_PUBLIC_APP_URL` | `https://tu-app.vercel.app` |
| `NEXT_PUBLIC_API_URL` | URL pública Railway (sin slash final) |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key de Supabase |

4. **Build command:** `npm run build` (default)
5. **Redeploy** obligatorio tras cambiar cualquier `NEXT_PUBLIC_*`

### CSP en producción

`next.config.mjs` construye `connect-src` desde `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_API_URL`. Configura esas vars **antes** del build en Vercel para que login y dashboard funcionen sin violaciones CSP.

---

## 4. Verificación end-to-end

| Paso | Acción | Esperado |
|------|--------|----------|
| 1 | `curl API/health` | 200 |
| 2 | Abrir Vercel URL → `/login` | Formulario login |
| 3 | Login con usuario Supabase | Dashboard (vacío o con datos) |
| 4 | Crear cuenta de crédito | KPIs actualizados |
| 5 | Segundo usuario en otro browser | No ve datos del primero |

---

## 5. Desarrollo local (sin cambios)

```bash
docker compose up --build -d   # target development: migrate + seed
npm run dev
```

---

## Tests de integración (local)

```bash
docker compose up -d db api
docker compose exec api python -m pytest tests -v
```

---

## Resumen

| Pregunta | Respuesta |
|----------|-----------|
| ¿Supabase reemplaza Railway? | No — Supabase no ejecuta FastAPI |
| ¿Necesito Railway? | Sí (o similar) para hostear la API con el stack actual |
| ¿Seed en producción? | **No** — solo `run_prod.sh` (migrate + uvicorn) |
| ¿Dónde van los secrets? | Railway + Vercel dashboards, nunca en git |
