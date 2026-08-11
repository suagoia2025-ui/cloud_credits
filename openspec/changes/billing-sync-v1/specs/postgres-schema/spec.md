## ADDED Requirements

### Requirement: Billing connections table
PostgreSQL SHALL include a `billing_connections` table with workspace FK, provider FK, encrypted credential blob, status, last error, and last sync timestamp.

#### Scenario: Connection row persisted
- **WHEN** user connects AWS billing for their workspace
- **THEN** row exists in `billing_connections` with encrypted credentials and `provider_id=aws`

### Requirement: Credit accounts last sync column
The `credit_accounts` table SHALL include nullable `last_synced_at` timestamptz updated on successful billing sync.

#### Scenario: Sync timestamp on credit account
- **WHEN** AWS billing sync succeeds for an AWS credit account
- **THEN** `credit_accounts.last_synced_at` is set to sync completion time
