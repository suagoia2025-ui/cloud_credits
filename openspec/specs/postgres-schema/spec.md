# postgres-schema Specification

## Purpose
Define PostgreSQL schema for Cloud Credits Hub: entities mirroring TypeScript contracts, workspace isolation (v2.1), RLS policies, and idempotent seed from v1 mocks into a demo workspace only.

## Requirements

### Requirement: Schema mirrors TypeScript contracts
PostgreSQL tables SHALL store entities defined in `types/cloud.ts` using UUID primary keys (except provider slug and security check composite key) and snake_case columns. The `Challenge` entity SHALL be included.

#### Scenario: Credit account persisted
- **WHEN** a credit account is created with provider `aws`, balance 820, consumed 180
- **THEN** row exists in `credit_accounts` with matching numeric values, FK to `providers`, and FK to `workspaces`

### Requirement: Challenges table
PostgreSQL SHALL include a `challenges` table with workspace-scoped `external_id`, provider FK, category, status, optional deadline, official URL, notes, and optional `program_id` reference to the global catalog.

#### Scenario: Challenge row persisted
- **WHEN** user creates a challenge with title "AWS Hackathon", provider `aws`, status `applied`
- **THEN** row exists in `challenges` with matching fields and FK to `workspaces`

#### Scenario: Workspace-scoped external_id uniqueness
- **WHEN** two workspaces each create a challenge with `external_id=hackathon-2026`
- **THEN** both rows persist without unique constraint violation

### Requirement: Workspace-scoped uniqueness
User-facing tables SHALL enforce uniqueness per workspace, not globally on `external_id`.

#### Scenario: Same external_id in different workspaces
- **WHEN** two workspaces each have a credit account with `external_id=gcp-trial`
- **THEN** both rows persist without unique constraint violation

### Requirement: Initial seed from v1 mocks
The system SHALL provide a seed script populating providers, programs (global), and demo workspace data (accounts, projects, security checks) from v1 mock data.

#### Scenario: Seed idempotent
- **WHEN** seed script runs twice
- **THEN** database contains expected row counts without duplicate primary keys

#### Scenario: Demo workspace only
- **WHEN** seed script runs
- **THEN** credit accounts, projects, and security checks are linked to the workspace owned by `DEMO_WORKSPACE_OWNER_ID`

### Requirement: v2 to v2.1 migration cleanup
Migration `migrate_v21.py` SHALL drop legacy global unique indexes on `external_id`, remove orphan v2 rows without `workspace_id`, and set composite primary key on `security_checks (id, workspace_id)`.

#### Scenario: Migration safe on existing DB
- **WHEN** migration runs on a database seeded in v2
- **THEN** orphan rows without workspace are removed and schema supports multi-tenant seed
