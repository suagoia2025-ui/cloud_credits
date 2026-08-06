## MODIFIED Requirements

### Requirement: API security headers and CORS
The API SHALL apply SuaGO security headers and CORS whitelist. Production `ALLOWED_ORIGINS` SHALL include the Vercel deployment URL(s).

#### Scenario: CORS preflight from production frontend
- **WHEN** browser sends OPTIONS from the production Vercel origin with Authorization header
- **THEN** API responds with allowed origin matching the Vercel URL

### Requirement: Health endpoint
The API SHALL expose `GET /health` returning `{"status":"ok"}` without authentication, usable as Railway/Fly health check.

#### Scenario: Railway health check
- **WHEN** Railway probes `GET /health` on the deployed service
- **THEN** response status is 200
