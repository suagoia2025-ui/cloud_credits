## ADDED Requirements

### Requirement: Billing connection and sync endpoints
The API SHALL expose authenticated billing routes scoped to the user's workspace:

- `GET /api/v1/billing/connections` — connection status per provider (GCP, AWS, Vercel, Railway, Supabase)
- `PUT /api/v1/billing/connections/{provider}` — upsert encrypted credentials (v1: `aws` only)
- `DELETE /api/v1/billing/connections/{provider}` — disconnect
- `POST /api/v1/billing/sync/{provider}` — on-demand sync (v1: `aws` implemented; others 501)

#### Scenario: List billing connections
- **WHEN** authenticated user requests `GET /api/v1/billing/connections`
- **THEN** API returns 200 with masked status per provider for that workspace only

#### Scenario: AWS sync updates credit account
- **WHEN** authenticated user POSTs `POST /api/v1/billing/sync/aws` with valid connection and AWS credit account
- **THEN** API returns 200 with sync result including updated consumed amount

#### Scenario: Unauthenticated billing rejected
- **WHEN** auth is enabled and client calls billing routes without JWT
- **THEN** API responds with status 401
