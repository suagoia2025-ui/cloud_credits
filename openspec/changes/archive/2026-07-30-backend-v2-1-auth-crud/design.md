## Context

Fases v1–v2 entregaron dashboard, API de lectura y PostgreSQL con seed global (sin dueño por fila). Para uso multi-usuario real necesitamos identidad, aislamiento de datos y CRUD. El stack actual es monorepo Next.js + FastAPI + Docker Compose; Supabase es el target de producción (Auth + PostgreSQL con RLS nativo).

## Goals / Non-Goals

**Goals:**
- Autenticación JWT (Supabase Auth) en FastAPI y Next.js
- `workspace_id` + `user_id` en tablas user-facing; RLS en PostgreSQL
- CRUD de credit accounts, projects y PATCH de security checks
- Dashboard y directorio scoped al workspace del usuario autenticado
- Formularios de entrada manual en frontend

**Non-Goals:**
- Billing API sync (fase 3)
- Deploy advisor / challenge tracker
- Multi-workspace por usuario (v2.1 = 1 workspace por user)
- OAuth providers más allá de email/password Supabase

## Decisions

### 1. Supabase Auth como IdP
**Why:** Alineado con stack planificado; JWT estándar; login UI con `@supabase/ssr` en Next.js.
**Alternative:** Auth0 — rejected (costo/complexity para MVP personal).

### 2. Workspace = tenant único por usuario en v2.1
**Why:** Simplifica RLS; un usuario ve solo sus créditos/proyectos.
**Schema:** Tabla `workspaces` (id UUID, owner_user_id); FK `workspace_id` en credit_accounts, projects, security_checks.

### 3. RLS vía PostgreSQL policies + session variable
**Why:** SuaGO non-negotiable; defensa en profundidad aunque la API filtre.
**Pattern:** FastAPI setea `SET LOCAL app.current_workspace_id = '<uuid>'` por request autenticado.

### 4. JWT validation en FastAPI dependency
**Why:** `get_current_user` + `get_workspace` como deps; routers protegidos con `Depends`.
**Library:** PyJWT + Supabase JWT secret (HS256) o JWKS (RS256) según config.

### 5. Write API RESTful v1
```
POST   /api/v1/credit-accounts
PATCH  /api/v1/credit-accounts/{id}
DELETE /api/v1/credit-accounts/{id}
POST   /api/v1/projects
PATCH  /api/v1/projects/{id}
DELETE /api/v1/projects/{id}
PATCH  /api/v1/security-checks/{id}
GET    /api/v1/dashboard   (scoped, requiere auth)
GET    /api/v1/programs     (público — catálogo global)
```

### 6. Frontend auth con middleware Next.js
**Why:** Proteger rutas dashboard/directory; pasar `Authorization: Bearer` en server fetch.
**Public:** `/login`, `/programs` read-only sin auth opcional en v2.1.

### 7. Migración seed → workspace default
**Why:** Datos v2 seed se asignan a workspace demo (`DEMO_WORKSPACE_OWNER_ID`); nuevos usuarios Supabase empiezan con workspace vacío auto-creado en primer request.

### 8. Split de variables de entorno local
**Why:** Next.js y Docker Compose leen archivos distintos; evita duplicar secretos y confusiones.

| Archivo | Consumidor | Variables clave |
|---------|------------|-----------------|
| `.env.local` | Next.js (`npm run dev`) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_API_URL` |
| `backend/.env` | Docker Compose → API | `AUTH_ENABLED`, `SUPABASE_JWT_SECRET`, `ALLOWED_ORIGINS`, `DEMO_WORKSPACE_OWNER_ID` |
| `docker-compose.yml` | Override infra | `DATABASE_URL` con host `db`; `AUTH_ENABLED: "true"` explícito |

**Notas:**
- `NEXT_PUBLIC_SUPABASE_URL` debe ser la **Project URL** (`https://<ref>.supabase.co`), no la URL del dashboard.
- `SUPABASE_JWT_SECRET` = pestaña **Legacy JWT Secret** en Supabase (HS256). Claves ECC (P-256) quedan fuera de alcance v2.1.
- Usuarios se crean en Supabase Dashboard → Authentication → Users (sin página de registro en app).

### 9. CSP en Next.js para Supabase Auth
**Why:** `default-src 'self'` en `next.config.mjs` bloqueaba `connect-src` a Supabase y causaba NetworkError en login.
**Pattern:** `connect-src 'self' {supabase-origin} {api-origin}` derivado de env vars.

### 10. Sin mock para usuarios autenticados
**Why:** Fallback a `lib/data/mock.ts` mostraba balances ficticios ($1015) aunque el usuario estuviera logueado.
**Pattern:** Si hay `accessToken`, usar API o `getEmptyDashboardData()`; mock solo sin sesión/API en modo demo.

## Data Model Changes

| Table | Change |
|-------|--------|
| `workspaces` | NEW — id, owner_user_id, name, created_at |
| `credit_accounts` | ADD workspace_id FK, timestamps |
| `projects` | ADD workspace_id FK, timestamps |
| `security_checks` | ADD workspace_id FK (nullable for templates) |
| `credit_programs` | NO CHANGE — global catalog |
| `providers` | NO CHANGE — reference data |

## Auth Flow

```
1. User logs in via Supabase (Next.js /login)
2. Next.js stores session; server components read access_token
3. API requests include Authorization: Bearer <jwt>
4. FastAPI validates JWT → extracts sub (user_id)
5. Resolve workspace_id for user
6. SET LOCAL app.current_workspace_id; query with RLS
```

## Risks / Trade-offs

- **[Supabase coupling]** → Abstract JWT validation in `core/security.py`; env vars for secret/JWKS
- **[RLS + SQLAlchemy]** → Must set session var each request; integration test required
- **[Breaking v2 unauthenticated API]** → `/health` and `/programs` stay public; dashboard requires auth
- **[Seed migration]** → One-time script assigns existing rows to demo workspace

## Migration Plan

1. Alembic: workspaces table + workspace_id columns
2. RLS policies migration SQL (`migrate_v21.py`)
3. Backfill seed data to demo workspace only
4. Configure env: `.env.local` (frontend) + `backend/.env` (API) + `docker compose up`
5. Enable auth (`AUTH_ENABLED=true`); verify login and empty workspace for new user
6. Enable RLS; verify isolation with `docker compose exec api python -m pytest tests -v`
7. Deploy: see `docs/deploy.md` (Vercel + Supabase; Railway optional for FastAPI)

## Open Questions

- ¿Magic link only o email+password en v2.1? → **Resuelto:** email+password Supabase; usuarios creados en dashboard Supabase
- ¿Invitar colaboradores al workspace? → Fase 2.2
- ¿Validación JWT con claves ECC (P-256)? → Fuera de alcance v2.1; usar Legacy JWT Secret (HS256)
