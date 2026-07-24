# backend-api Specification

## Purpose
TBD - created by archiving change backend-v2-api. Update Purpose after archive.
## Requirements
### Requirement: Health endpoint
The API SHALL expose `GET /health` returning `{"status":"ok"}`.

#### Scenario: Health check passes
- **WHEN** client requests `GET /health`
- **THEN** response status is 200 with JSON body `{"status":"ok"}`

### Requirement: Dashboard read endpoint
The API SHALL expose `GET /api/v1/dashboard` returning summary, credit accounts, projects, alerts, and security posture computed from database records.

#### Scenario: Dashboard data from database
- **WHEN** database is seeded and client requests dashboard
- **THEN** response includes all five provider credit accounts and computed KPIs

### Requirement: Programs read endpoint
The API SHALL expose `GET /api/v1/programs` with optional `type` query filter matching program types from v1.

#### Scenario: Filter programs by type
- **WHEN** client requests `GET /api/v1/programs?type=startup`
- **THEN** response lists only programs with type `startup`

### Requirement: API security headers and CORS
The API SHALL apply SuaGO security headers and CORS whitelist including `http://localhost:3000`.

#### Scenario: CORS preflight from frontend
- **WHEN** browser sends OPTIONS from localhost:3000
- **THEN** API responds with allowed origin header for localhost:3000

