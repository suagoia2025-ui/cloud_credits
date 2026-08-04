# auth-jwt Specification

## Purpose
Define Supabase Auth integration: JWT validation in FastAPI (HS256 Legacy Secret), Next.js login/logout, route protection, and workspace bootstrap on first login.

## Requirements

### Requirement: API validates Supabase JWT on protected routes
The API SHALL validate `Authorization: Bearer <jwt>` on all routes except `/health` and read-only `/api/v1/programs`.

Validation SHALL use the **Legacy JWT Secret** from Supabase (HS256, audience `authenticated`) when `AUTH_ENABLED=true`.

#### Scenario: Valid token accepted
- **WHEN** client sends a valid non-expired Supabase JWT signed with HS256
- **THEN** API processes the request and attaches `user_id` from JWT `sub` claim

#### Scenario: Missing token rejected
- **WHEN** auth is enabled and client requests `GET /api/v1/dashboard` without Authorization header
- **THEN** API responds with status 401 and error body

#### Scenario: Expired token rejected
- **WHEN** client sends an expired JWT
- **THEN** API responds with status 401

#### Scenario: Legacy JWT secret configuration
- **WHEN** operator configures `SUPABASE_JWT_SECRET` in `backend/.env`
- **THEN** value SHALL be copied from Supabase Dashboard → Project Settings → JWT Keys → **Legacy JWT Secret** tab (not ECC signing key IDs)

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
