## Why

El dashboard v1 usa datos mock estáticos en `lib/data/mock.ts`. Para persistencia real, entrada manual de créditos y despliegue en producción, necesitamos PostgreSQL (Supabase-compatible) y una API FastAPI de lectura que alimente el frontend sin romper la UX actual.

## What Changes

- Añadir servicio **FastAPI** en `backend/` con endpoints de lectura para dashboard y directorio.
- Crear **esquema PostgreSQL** alineado con `types/cloud.ts` (UUID PKs, snake_case).
- **Seed** inicial desde los mocks de v1.
- **docker-compose** con PostgreSQL + API para desarrollo local.
- Conectar **Next.js** a la API vía `NEXT_PUBLIC_API_URL`, con fallback a mock si la API no está disponible.

## Capabilities

### New Capabilities

- `backend-api`: FastAPI v1 read endpoints, health check, CORS, security headers.
- `postgres-schema`: Tablas providers, credit_accounts, projects, credit_programs, security_checks.
- `frontend-api-integration`: Server-side fetch con fallback mock.

### Modified Capabilities

- `dashboard-overview`: Dashboard MAY load from API when configured.
- `provider-directory`: Directory MAY load programs from API when configured.
- `credit-tracking`: Credit data persisted in PostgreSQL.

## Impact

- Nuevo directorio `backend/` con FastAPI, Alembic, Docker.
- `docker-compose.yml` en raíz del repo.
- `.env.example` ampliado con `DATABASE_URL` y `NEXT_PUBLIC_API_URL`.
- **Fuera de alcance**: auth JWT, RLS multi-tenant, billing APIs, endpoints de escritura (fase 2.1).
