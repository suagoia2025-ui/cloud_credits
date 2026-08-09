# backend-api Specification

## Purpose
Define the FastAPI read/write API for Cloud Credits Hub: health checks, workspace-scoped dashboard, public program catalog, JWT-protected routes, and SuaGO security headers.

## Requirements

### Requirement: Dashboard read endpoint
The API SHALL expose `GET /api/v1/dashboard` returning summary, credit accounts, projects, alerts, and security posture computed from database records **for the authenticated user's workspace only**.

When `AUTH_ENABLED=true` and auth is configured (`SUPABASE_URL` and/or `SUPABASE_JWT_SECRET`), unauthenticated requests SHALL receive 401.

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
The API SHALL apply SuaGO security headers and CORS whitelist including `http://localhost:3000`. Production `ALLOWED_ORIGINS` SHALL include the Vercel deployment URL(s). CORS SHALL allow the `Authorization` header.

#### Scenario: CORS preflight from local frontend
- **WHEN** browser sends OPTIONS from localhost:3000 with Authorization header
- **THEN** API responds with allowed origin and Authorization in allowed headers

#### Scenario: CORS preflight from production frontend
- **WHEN** browser sends OPTIONS from the production Vercel origin with Authorization header
- **THEN** API responds with allowed origin matching the Vercel URL

### Requirement: Health endpoint for platform probes
The API SHALL expose `GET /health` returning `{"status":"ok"}` without authentication, usable as Railway health check.

#### Scenario: Railway health check
- **WHEN** Railway probes `GET /health` on the deployed service
- **THEN** response status is 200

### Requirement: Auth configuration via environment
The API SHALL read auth settings from `backend/.env` (or container env): `AUTH_ENABLED`, `SUPABASE_URL`, `SUPABASE_JWT_SECRET`, `DEMO_WORKSPACE_OWNER_ID`.

#### Scenario: Auth enabled with JWKS (production)
- **WHEN** `AUTH_ENABLED=true` and `SUPABASE_URL` is configured
- **THEN** protected routes verify Supabase JWTs via JWKS (ES256) with audience `authenticated`

#### Scenario: Auth enabled with legacy secret (local/tests)
- **WHEN** `AUTH_ENABLED=true` and `SUPABASE_JWT_SECRET` is configured for HS256 tokens
- **THEN** protected routes accept valid HS256 JWTs with audience `authenticated`

#### Scenario: Demo workspace isolated
- **WHEN** seed script runs
- **THEN** v1 mock data is assigned only to the workspace owned by `DEMO_WORKSPACE_OWNER_ID`, not to real Supabase users

### Requirement: Challenges CRUD endpoints
The API SHALL expose authenticated CRUD on `/api/v1/challenges` scoped to the user's workspace.

#### Scenario: List challenges
- **WHEN** authenticated user requests `GET /api/v1/challenges`
- **THEN** API returns 200 with array of challenges for that workspace only

#### Scenario: Create challenge
- **WHEN** authenticated user POSTs valid challenge payload
- **THEN** API returns 201 with created challenge including generated `id` (external_id)

#### Scenario: Update challenge status
- **WHEN** authenticated user PATCHes `{ "status": "completed" }` on owned challenge
- **THEN** API returns 200 with updated challenge

#### Scenario: Delete challenge
- **WHEN** authenticated user DELETEs owned challenge
- **THEN** API returns 204

#### Scenario: Cross-workspace challenge rejected
- **WHEN** user PATCHes or DELETEs a challenge id belonging to another workspace
- **THEN** API returns 404
