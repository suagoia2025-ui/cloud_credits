# credit-crud Specification

## Purpose
Define authenticated write API and UI for credit accounts, projects, and security check toggles, scoped to the user's workspace.

## Requirements

### Requirement: Create credit account
The API SHALL expose `POST /api/v1/credit-accounts` accepting provider, label, balance, consumed, expiresAt, and alertThresholds.

#### Scenario: Create account success
- **WHEN** authenticated user POSTs valid credit account payload
- **THEN** API returns 201 with created account including generated id

#### Scenario: Create account validation error
- **WHEN** balance is negative
- **THEN** API returns 422 with validation details

### Requirement: Update credit account
The API SHALL expose `PATCH /api/v1/credit-accounts/{id}` for partial updates scoped to user's workspace.

#### Scenario: Update balance
- **WHEN** user PATCHes balance to 500 on owned account
- **THEN** API returns 200 with updated account and dashboard KPIs reflect change on next fetch

### Requirement: Delete credit account
The API SHALL expose `DELETE /api/v1/credit-accounts/{id}` removing account from user's workspace.

#### Scenario: Delete owned account
- **WHEN** user DELETEs an account they own
- **THEN** API returns 204 and account no longer appears on dashboard

### Requirement: CRUD projects
The API SHALL expose `POST`, `PATCH`, and `DELETE` on `/api/v1/projects` with name, type, providers, and monthlyEstimateUsd.

#### Scenario: Create project
- **WHEN** user creates a project with providers gcp and aws
- **THEN** project appears in dashboard active project count

### Requirement: Project create form in dashboard
The dashboard SHALL provide UI to create projects via `POST /api/v1/projects` with auth token.

#### Scenario: Create project from UI
- **WHEN** user submits the project form with name, type, providers, and monthly estimate
- **THEN** project appears in the projects list after successful API response

### Requirement: Update security check status
The API SHALL expose `PATCH /api/v1/security-checks/{id}` to toggle `passed` boolean.

#### Scenario: Mark check passed
- **WHEN** user PATCHes `passed: true` on a pending check
- **THEN** security posture score increases on next dashboard fetch
