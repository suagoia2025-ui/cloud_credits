# auth-jwt Specification

## Purpose
Define Supabase Auth integration: JWT validation in FastAPI (JWKS ES256 for Signing Keys, HS256 legacy fallback), Next.js login/logout, route protection, and workspace bootstrap on first login.

## Requirements

### Requirement: API validates Supabase JWT on protected routes
The API SHALL validate `Authorization: Bearer <jwt>` on all routes except `/health` and read-only `/api/v1/programs`.

When `AUTH_ENABLED=true`, validation SHALL verify audience `authenticated` using:
- **JWKS** from `{SUPABASE_URL}/auth/v1/.well-known/jwks.json` for ES256 tokens (Supabase JWT Signing Keys), when `SUPABASE_URL` is configured
- **Legacy JWT Secret** (HS256) when `SUPABASE_JWT_SECRET` is configured (local dev / integration tests)

#### Scenario: Valid ES256 token accepted (production)
- **WHEN** client sends a valid non-expired Supabase JWT signed with ES256 and verifiable via JWKS
- **THEN** API processes the request and attaches `user_id` from JWT `sub` claim

#### Scenario: Valid HS256 token accepted (legacy/tests)
- **WHEN** client sends a valid non-expired Supabase JWT signed with HS256 and legacy secret is configured
- **THEN** API processes the request and attaches `user_id` from JWT `sub` claim

#### Scenario: Missing token rejected
- **WHEN** auth is enabled and client requests `GET /api/v1/dashboard` without Authorization header
- **THEN** API responds with status 401 and error body

#### Scenario: Expired token rejected
- **WHEN** client sends an expired JWT
- **THEN** API responds with status 401

#### Scenario: Production JWKS configuration
- **WHEN** operator deploys to Railway with Supabase JWT Signing Keys enabled
- **THEN** `SUPABASE_URL` SHALL be set to `https://<ref>.supabase.co` (API verifies via JWKS; legacy secret optional)

#### Scenario: Legacy JWT secret configuration (optional)
- **WHEN** operator configures `SUPABASE_JWT_SECRET` for HS256-only environments
- **THEN** value SHALL be copied from Supabase Dashboard → JWT Keys → **Legacy JWT Secret**

### Requirement: Supabase users created in dashboard
The system does not include a sign-up page in v2.1. Operators SHALL create users manually in Supabase Dashboard → Authentication → Users with **Auto Confirm User** enabled for local dev.

#### Scenario: First login
- **WHEN** operator creates a user in Supabase and logs in via `/login`
- **THEN** API auto-creates an empty workspace (`My Workspace`) for that user's UUID

### Requirement: Next.js login page authenticates via Supabase
The frontend SHALL provide `/login` using Supabase Auth (email + password) and redirect to dashboard on success.

#### Scenario: Successful login
- **WHEN** user submits valid credentials on `/login`
- **THEN** user is redirected to `/` with an active session

#### Scenario: Unauthenticated dashboard access
- **WHEN** unauthenticated user navigates to `/`
- **THEN** user is redirected to `/login`

### Requirement: Logout clears session
The frontend SHALL provide logout that clears Supabase session and redirects to `/login`.

#### Scenario: User logs out
- **WHEN** user clicks logout in the header
- **THEN** session is cleared and user lands on `/login`
