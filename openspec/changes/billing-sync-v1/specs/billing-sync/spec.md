## ADDED Requirements

### Requirement: Workspace-scoped billing connections
The system SHALL store billing API credentials per workspace and provider, encrypted at rest, with RLS isolation. Supported provider slots: **GCP, AWS, Vercel, Railway, Supabase** (AWS adapter implemented in v1).

#### Scenario: User connects AWS billing
- **WHEN** authenticated user submits valid AWS credentials via `PUT /api/v1/billing/connections/aws`
- **THEN** connection is stored encrypted and status is `connected`

#### Scenario: Credentials never returned in API responses
- **WHEN** user requests `GET /api/v1/billing/connections`
- **THEN** response includes provider status and timestamps but SHALL NOT include secret values

#### Scenario: Cross-workspace connection isolation
- **WHEN** user B requests billing connections
- **THEN** user B cannot see or mutate user A's connections

### Requirement: On-demand AWS billing sync
The system SHALL expose `POST /api/v1/billing/sync/aws` to fetch AWS spend (last 30 days via Cost Explorer) and update the workspace's AWS credit account `consumed` field.

#### Scenario: Successful AWS sync
- **WHEN** user with connected AWS billing and an AWS credit account triggers sync
- **THEN** API returns 200 with updated `consumed`, `syncedAt`, and billing period bounds

#### Scenario: Sync without AWS credit account
- **WHEN** user triggers AWS sync but has no AWS credit account in workspace
- **THEN** API returns 404 with actionable error message

#### Scenario: Sync without connection
- **WHEN** user triggers AWS sync without AWS billing connection
- **THEN** API returns 400 indicating connection required

#### Scenario: Invalid AWS credentials
- **WHEN** Cost Explorer rejects credentials
- **THEN** API returns 502 or 401 with sanitized error; connection status set to `error`

### Requirement: Non-AWS providers reserved for v2
Billing sync endpoints for **GCP, Vercel, Railway, and Supabase** SHALL exist in the connection model but return `501 Not Implemented` for sync in v1.

#### Scenario: GCP sync not yet available
- **WHEN** user POSTs to `/api/v1/billing/sync/gcp`
- **THEN** API returns 501 with message that GCP billing sync is planned

### Requirement: Last sync timestamp visible
Credit accounts and billing connections SHALL record `lastSyncedAt` after a successful sync.

#### Scenario: UI shows last sync
- **WHEN** AWS sync completes successfully
- **THEN** AWS provider card displays relative time since last sync
