## Context

Stack actual: Next.js 14 (frontend) + FastAPI (API) + PostgreSQL. Local usa Docker Compose; producción target: **Vercel + Supabase (Auth + DB) + Railway (API)**.

Supabase **no** hospeda FastAPI — Railway (o similar) sigue siendo necesario para la capa API con la arquitectura actual.

## Goals / Non-Goals

**Goals:**
- Frontend accesible en URL pública Vercel con login Supabase funcional
- API accesible en URL pública con auth JWT y DB Supabase
- Migraciones idempotentes ejecutables contra Supabase Postgres
- Secrets fuera del repo; plantillas documentadas

**Non-Goals:**
- Eliminar Railway moviendo API a Vercel (fase futura opcional)
- Multi-region, autoscaling avanzado
- Staging environment separado (MVP: prod único)

## Decisions

### 1. Vercel para frontend
**Why:** Next.js nativo, deploy automático desde git, edge middleware para auth.
**Config:** Env vars en dashboard Vercel; build command `npm run build`.

### 2. Railway para FastAPI
**Why:** Docker-first, `$PORT` dinámico, health checks, bajo friction para Python.
**Alternative:** Fly.io / Render — mismo contrato env, distinto manifest.

### 3. Supabase PostgreSQL como DB prod
**Why:** Ya usamos Supabase Auth; un solo proveedor para identidad + datos.
**Connection:** URI con SSL (`?sslmode=require`); pooler según carga.

### 4. Startup prod sin seed
**Why:** Seed demo (`DEMO_WORKSPACE_OWNER_ID`) no debe correr en cada deploy prod.
**Pattern:**
```bash
# dev (docker-compose): migrate + seed + uvicorn
# prod (Railway):         migrate + uvicorn
```

### 5. Migraciones vía `migrate_v21.py`
**Why:** Ya existe y es idempotente; Alembic formal en fase posterior.
**Run once:** Manual o en Railway `release` command antes de start.

### 6. CORS y CSP en prod
**Why:** `ALLOWED_ORIGINS` debe incluir dominio Vercel; CSP `connect-src` debe incluir API URL prod + Supabase.
**Pattern:** Env-driven en `next.config.mjs` y `backend` settings.

## Environment Matrix

| Variable | Vercel | Railway | Supabase |
|----------|--------|---------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | — | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | — | Anon key |
| `NEXT_PUBLIC_API_URL` | ✅ | — | URL pública Railway |
| `NEXT_PUBLIC_APP_URL` | ✅ | — | URL Vercel |
| `DATABASE_URL` | — | ✅ | Postgres URI |
| `SUPABASE_JWT_SECRET` | — | ✅ | Legacy JWT Secret |
| `AUTH_ENABLED` | — | ✅ | `true` |
| `ALLOWED_ORIGINS` | — | ✅ | URL Vercel |
| `APP_ENV` | — | ✅ | `production` |

## Deployment Flow

```
1. Crear proyecto Supabase (Auth + Postgres) — ya existe cloud_credits_hub
2. Ejecutar migrate_v21.py contra Supabase DB (local one-shot)
3. Deploy API en Railway → obtener API_URL
4. Deploy frontend en Vercel con NEXT_PUBLIC_API_URL
5. Verificar: login → dashboard vacío → crear cuenta
```

## Risks / Trade-offs

- **[Supabase connection limits]** → Usar pooler URI en Railway si hay muchas conexiones
- **[Seed en prod accidental]** → CMD prod explícito sin seed
- **[CSP bloquea login]** → Validar connect-src con dominios prod antes de go-live
- **[Legacy JWT rotation]** → Documentar re-sync de `SUPABASE_JWT_SECRET` en Railway

## Open Questions

- ¿Dominio custom o `.vercel.app` / `.railway.app` para MVP? → Default: subdominios del proveedor
- ¿Railway Hobby vs Pro? → Decisión del operador según uso
