## Why

Auth, CRUD y RLS están implementados y probados en local (`docker compose` + Supabase Auth). Para uso real fuera de la máquina del desarrollador necesitamos desplegar el frontend, conectar la API a PostgreSQL de Supabase y configurar variables de entorno de producción de forma reproducible.

`docs/deploy.md` documenta el proceso manual; falta infraestructura como código y un change OpenSpec que guíe la implementación.

## What Changes

- Desplegar **Next.js** en **Vercel** con vars `NEXT_PUBLIC_*` de producción
- Desplegar **FastAPI** en **Railway** (u host equivalente) apuntando a **Supabase PostgreSQL**
- Ejecutar **migraciones v2.1** contra Supabase Postgres (una vez, no seed en cada arranque prod)
- Separar **startup prod** del API: migrar sí, seed demo no
- Configurar **CORS** y **CSP** para dominios de producción
- Checklist de secrets: `SUPABASE_JWT_SECRET`, `DATABASE_URL`, `ALLOWED_ORIGINS`

## Capabilities

### New Capabilities

- `production-deploy`: Configuración Vercel + Railway, migraciones Supabase, startup prod, env checklist

### Modified Capabilities

- `frontend-api-integration`: CSP `connect-src` incluye dominios prod de Vercel/API/Supabase
- `backend-api`: Startup prod sin seed automático; health check en Railway

## Impact

- `backend/Dockerfile` — CMD distinto para prod vs dev
- `railway.toml` o `backend/railway.json` — deploy API
- `vercel.json` (si aplica) — headers/regions
- `.env.example` / `backend/.env.example` — comentarios prod
- `docs/deploy.md` — alinear con configs reales post-implementación

## Non-Goals

- Migrar FastAPI a Next.js API Routes (opción B de docs/deploy.md)
- CI/CD GitHub Actions completo (opcional en fase posterior)
- Billing APIs, deploy advisor, challenge tracker
- Supabase ECC JWT / JWKS (seguimos con Legacy Secret HS256)
