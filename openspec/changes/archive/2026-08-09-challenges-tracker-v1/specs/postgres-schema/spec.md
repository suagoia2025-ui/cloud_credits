## ADDED Requirements

### Requirement: Challenges table
PostgreSQL SHALL include a `challenges` table with workspace-scoped `external_id`, provider FK, category, status, optional deadline, official URL, notes, and optional `program_id` reference to the global catalog.

#### Scenario: Challenge row persisted
- **WHEN** user creates a challenge with title "AWS Hackathon", provider `aws`, status `applied`
- **THEN** row exists in `challenges` with matching fields and FK to `workspaces`

#### Scenario: Workspace-scoped external_id uniqueness
- **WHEN** two workspaces each create a challenge with `external_id=hackathon-2026`
- **THEN** both rows persist without unique constraint violation

## MODIFIED Requirements

### Requirement: Schema mirrors TypeScript contracts
PostgreSQL tables SHALL store entities defined in `types/cloud.ts` using UUID primary keys (except provider slug and security check composite key) and snake_case columns. The `Challenge` entity SHALL be included.

#### Scenario: Credit account persisted
- **WHEN** a credit account is created with provider `aws`, balance 820, consumed 180
- **THEN** row exists in `credit_accounts` with matching numeric values, FK to `providers`, and FK to `workspaces`
