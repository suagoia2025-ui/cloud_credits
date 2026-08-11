## MODIFIED Requirements

### Requirement: Credit accounts track balance and consumption
The system SHALL model each credit account with provider, balance, currency, consumed amount, alert thresholds (70% and 90%), optional expiration date, **optional `lastSyncedAt`**, and **workspace_id** for tenant isolation. Users SHALL create and edit accounts via API. **`consumed` MAY be updated by billing sync** in addition to manual PATCH.

#### Scenario: Credit usage calculated
- **WHEN** a credit account has balance 300 and consumed 210
- **THEN** system displays 70% usage and triggers warning-level alert status

#### Scenario: Credit expiration displayed
- **WHEN** a credit account has an expiration date within 30 days
- **THEN** dashboard shows expiration warning in alerts panel

#### Scenario: User edits credit balance
- **WHEN** authenticated user updates account balance via PATCH
- **THEN** dashboard reflects new balance and recalculated usage percentage

#### Scenario: Billing sync updates consumed
- **WHEN** user completes successful AWS billing sync for workspace with AWS credit account
- **THEN** `consumed` reflects Cost Explorer spend for the last 30 days and `lastSyncedAt` is set
