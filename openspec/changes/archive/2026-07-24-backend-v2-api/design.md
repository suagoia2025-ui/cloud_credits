## Context

Fase 2 del plan de migración v1 → v2: reemplazar mock estático por PostgreSQL + FastAPI read API. Single-user / workspace único en v2 (sin auth); RLS en fase 2.1 con Supabase Auth.

## Goals / Non-Goals

**Goals:**
- PostgreSQL schema matching `types/cloud.ts`
- `GET /api/v1/dashboard` and `GET /api/v1/programs`
- Seed from v1 mock data
- Docker Compose local dev
- Frontend API integration with mock fallback

**Non-Goals:**
- JWT auth, RLS policies
- Write endpoints (manual credit entry → phase 2.1)
- AWS/GCP billing sync (phase 3)
- Deploy advisor engine

## Decisions

### 1. Monorepo: `backend/` + Next.js root
**Why:** Single repo, shared types contract via OpenAPI-aligned Pydantic schemas mirroring `types/cloud.ts`.

### 2. SQLAlchemy 2.x + Alembic + asyncpg (sync session for v2 simplicity)
**Why:** SuaGO standard; sync SQLAlchemy keeps v2 scope smaller. Can migrate to async later.

### 3. Computed alerts on API (not stored)
**Why:** Matches v1 `buildAlerts()` logic; avoids stale alert rows.

### 4. Mock fallback in Next.js server components
**Why:** Frontend works offline / without Docker; graceful degradation for demos.

## API Contract

```
GET /health                          → { "status": "ok" }
GET /api/v1/dashboard                → DashboardResponse
GET /api/v1/programs?type=trial      → CreditProgram[]
```

## PostgreSQL Tables

| Table | Notes |
|-------|-------|
| `providers` | PK: slug (gcp, aws, …) |
| `credit_accounts` | UUID PK, FK provider |
| `projects` | UUID PK |
| `project_providers` | M2M projects ↔ providers |
| `credit_programs` | String slug PK |
| `security_checks` | String slug PK |

## Risks

- **No auth in v2** → API read-only, local/dev only until 2.1
- **Schema drift vs TS types** → Pydantic schemas mirror TypeScript interfaces; document in OpenSpec
