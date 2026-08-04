# backend-api Specification

## Purpose
Define the FastAPI read/write API for Cloud Credits Hub: health checks, workspace-scoped dashboard, public program catalog, JWT-protected routes, and SuaGO security headers.

## Requirements

### Requirement: Health endpoint
The API SHALL expose `GET /health` returning `{"status":"ok"}` without authentication.

#### Scenario: Health check passes
- **WHEN** client requests `GET /health`
- **THEN** response status is 200 with JSON body `{"status":"ok"}`

### Requirement: Dashboard read endpoint
The API SHALL expose `GET /api/v1/dashboard` returning summary, credit accounts, projects, alerts, and security posture computed from database records **for the authenticated user's workspace only**.

When `AUTH_ENABLED=true` and `SUPABASE_JWT_SECRET` is set, unauthenticated requests SHALL receive 401.

#### Scenario: Dashboard data scoped to workspace
- **WHEN** authenticated user with credit accounts requests dashboard
- **THEN** response includes only rows matching that user's workspace

#### Scenario: New user empty dashboard
- **WHEN** authenticated user with a newly created workspace requests dashboard
- **THEN** response includes zero credit accounts, zero projects, and zeroed KPIs

#### Scenario: Unauthenticated dashboard rejected
- **WHEN** auth is enabled and client requests dashboard without JWT
- **THEN** API responds with status 401

### Requirement: Programs read endpoint
The API SHALL expose `GET /api/v1/programs` with optional `type` query filter. This endpoint SHALL remain **public** (no auth required) as a global catalog.

#### Scenario: Filter programs by type
- **WHEN** client requests `GET /api/v1/programs?type=startup`
- **THEN** response lists only programs with type `startup`

### Requirement: API security headers and CORS
The API SHALL apply SuaGO security headers and CORS whitelist including `http://localhost:3000`. CORS SHALL allow the `Authorization` header.

#### Scenario: CORS preflight from frontend
- **WHEN** browser sends OPTIONS from localhost:3000 with Authorization header
- **THEN** API responds with allowed origin and Authorization in allowed headers

### Requirement: Auth configuration via environment
The API SHALL read auth settings from `backend/.env` (or container env): `AUTH_ENABLED`, `SUPABASE_JWT_SECRET`, `DEMO_WORKSPACE_OWNER_ID`.

#### Scenario: Auth enabled in Docker
- **WHEN** `AUTH_ENABLED=true` and JWT secret is configured in `backend/.env`
- **THEN** protected routes require a valid Supabase JWT (HS256, audience `authenticated`)

#### Scenario: Demo workspace isolated
- **WHEN** seed script runs
- **THEN** v1 mock data is assigned only to the workspace owned by `DEMO_WORKSPACE_OWNER_ID`, not to real Supabase users
