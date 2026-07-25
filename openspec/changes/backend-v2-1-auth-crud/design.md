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
**Why:** Datos v2 seed se asignan a workspace demo; nuevos usuarios empiezan vacíos o con onboarding copy.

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
2. RLS policies migration SQL
3. Backfill seed data to demo workspace
4. Deploy API with auth; update frontend env (SUPABASE_URL, keys)
5. Enable RLS; verify isolation with two test users

## Open Questions

- ¿Magic link only o email+password en v2.1? → Default: email+password Supabase
- ¿Invitar colaboradores al workspace? → Fase 2.2
