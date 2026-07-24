# postgres-schema Specification

## Purpose
TBD - created by archiving change backend-v2-api. Update Purpose after archive.
## Requirements
### Requirement: Schema mirrors TypeScript contracts
PostgreSQL tables SHALL store entities defined in `types/cloud.ts` using UUID primary keys (except provider slug) and snake_case columns.

#### Scenario: Credit account persisted
- **WHEN** a credit account is seeded with provider `aws`, balance 820, consumed 180
- **THEN** row exists in `credit_accounts` with matching numeric values and FK to `providers`

### Requirement: Initial seed from v1 mocks
The system SHALL provide a seed script populating providers, accounts, projects, programs, and security checks from v1 mock data.

#### Scenario: Seed idempotent
- **WHEN** seed script runs twice
- **THEN** database contains expected row counts without duplicate primary keys

