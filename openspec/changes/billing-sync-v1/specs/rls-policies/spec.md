## ADDED Requirements

### Requirement: RLS on billing connections
PostgreSQL SHALL enable Row-Level Security on `billing_connections` with the same `workspace_isolation` policy pattern as other tenant tables.

#### Scenario: RLS blocks cross-workspace billing read
- **WHEN** session `app.current_workspace_id` is workspace A
- **THEN** queries on `billing_connections` return only rows where `workspace_id = A`

#### Scenario: Cross-user billing connection isolation test
- **WHEN** user A connects AWS billing and user B requests `GET /api/v1/billing/connections`
- **THEN** user B's response does not reflect user A's connection state
