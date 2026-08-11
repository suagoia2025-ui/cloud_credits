## ADDED Requirements

### Requirement: Frontend billing API client
The frontend API client SHALL expose `getBillingConnections`, `upsertBillingConnection`, `deleteBillingConnection`, and `syncBilling` helpers returning `{ data, error }` consistent with existing mutation helpers.

#### Scenario: Sync AWS from client
- **WHEN** client calls `syncBilling('aws', token)`
- **THEN** request is `POST /api/v1/billing/sync/aws` with Authorization header

### Requirement: Dashboard AWS billing sync UI
When `NEXT_PUBLIC_API_URL` is set, the AWS provider card SHALL offer connect and sync controls for billing integration.

#### Scenario: Connect AWS from dashboard
- **WHEN** user submits AWS credentials in provider card connect form
- **THEN** credentials are sent via PUT and card shows connected state without displaying secrets

#### Scenario: Sync refreshes dashboard
- **WHEN** user clicks Sync billing on AWS card and sync succeeds
- **THEN** consumed percentage and KPIs refresh after `router.refresh()`

## MODIFIED Requirements

### Requirement: Credit entry forms submit to write API
The dashboard SHALL provide UI to create, **update**, and **delete** credit accounts and projects, submitting to write endpoints with auth token. The challenges tracker SHALL provide the same write pattern for challenges. **AWS credit accounts SHALL additionally support billing sync actions.**

#### Scenario: Create account from UI
- **WHEN** user submits new credit account form with valid data
- **THEN** account appears in provider grid after successful API response

#### Scenario: Update account from UI
- **WHEN** user saves edits on an existing provider card
- **THEN** account values update after successful PATCH and dashboard refresh

#### Scenario: Delete project from UI
- **WHEN** user confirms delete on a project row
- **THEN** project is removed from the list after successful DELETE and dashboard refresh

#### Scenario: Create challenge from tracker UI
- **WHEN** user submits new challenge form with valid data
- **THEN** challenge appears in list after successful API response and page refresh

#### Scenario: AWS billing sync from dashboard
- **WHEN** user triggers billing sync on AWS provider card
- **THEN** consumed value updates in UI after successful sync response
