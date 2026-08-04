# rls-policies Specification

## Purpose
Define PostgreSQL Row-Level Security and workspace isolation for multi-tenant credit tracking via `workspace_id` and session-scoped RLS context.

## Requirements

### Requirement: User-facing tables have workspace isolation
The system SHALL add `workspace_id` UUID foreign key to `credit_accounts`, `projects`, and `security_checks` tables.

#### Scenario: Credit account belongs to workspace
- **WHEN** a credit account row is created via API
- **THEN** row includes `workspace_id` matching the authenticated user's workspace

### Requirement: RLS enabled on tenant tables
PostgreSQL SHALL enable Row-Level Security on `credit_accounts`, `projects`, and `security_checks`.

#### Scenario: RLS blocks cross-workspace read
- **WHEN** session `app.current_workspace_id` is workspace A
- **THEN** queries return only rows where `workspace_id = A`

#### Scenario: RLS blocks cross-workspace write
- **WHEN** user attempts to update a row belonging to another workspace
- **THEN** update affects zero rows and API returns 404

### Requirement: API sets workspace context per request
FastAPI SHALL execute `SET LOCAL app.current_workspace_id` at the start of each authenticated database transaction.

#### Scenario: Session variable set on auth request
- **WHEN** authenticated request hits a write endpoint
- **THEN** database session has `app.current_workspace_id` matching user's workspace

### Requirement: Integration test for workspace isolation
The backend SHALL include an integration test verifying two distinct JWT subjects cannot read each other's credit accounts.

#### Scenario: Cross-user dashboard isolation
- **WHEN** user A creates a credit account and user B requests dashboard
- **THEN** user B's response does not include user A's account
