## MODIFIED Requirements

### Requirement: Dashboard read endpoint
The API SHALL expose `GET /api/v1/dashboard` returning summary, credit accounts, projects, alerts, and security posture computed from database records **for the authenticated user's workspace only**. Unauthenticated requests SHALL receive 401 when auth is enabled.

#### Scenario: Dashboard data from database
- **WHEN** authenticated user with seeded workspace requests dashboard
- **THEN** response includes credit accounts and KPIs scoped to that workspace only

#### Scenario: New user empty dashboard
- **WHEN** authenticated user with a newly created workspace requests dashboard
- **THEN** response includes zero credit accounts and zeroed KPIs

#### Scenario: Unauthenticated dashboard rejected
- **WHEN** auth is enabled and client requests dashboard without JWT
- **THEN** API responds with status 401

### Requirement: Programs read endpoint
The API SHALL expose `GET /api/v1/programs` with optional `type` query filter. This endpoint SHALL remain **public** (no auth required) as a global catalog.

#### Scenario: Filter programs by type
- **WHEN** client requests `GET /api/v1/programs?type=startup`
- **THEN** response lists only programs with type `startup`

### Requirement: API security headers and CORS
The API SHALL apply SuaGO security headers and CORS whitelist including `http://localhost:3000`. CORS SHALL allow `Authorization` header.

#### Scenario: CORS preflight from frontend
- **WHEN** browser sends OPTIONS from localhost:3000 with Authorization header
- **THEN** API responds with allowed origin and Authorization in allowed headers
