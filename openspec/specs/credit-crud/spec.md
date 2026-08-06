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
The API SHALL expose `PATCH /api/v1/credit-accounts/{id}` for partial updates scoped to user's workspace. The dashboard UI SHALL invoke this endpoint when the user saves edits on a provider card.

#### Scenario: Update balance
- **WHEN** user PATCHes balance to 500 on owned account (via UI or API)
- **THEN** API returns 200 with updated account and dashboard KPIs reflect change on next fetch

#### Scenario: Update another user's account rejected
- **WHEN** user PATCHes an account id belonging to another workspace
- **THEN** API returns 404

### Requirement: Delete credit account
The API SHALL expose `DELETE /api/v1/credit-accounts/{id}` removing account from user's workspace. The dashboard UI SHALL invoke this endpoint after user confirmation.

#### Scenario: Delete owned account
- **WHEN** user DELETEs an account they own (via UI or API)
- **THEN** API returns 204 and account no longer appears on dashboard

### Requirement: CRUD projects
The API SHALL expose `POST`, `PATCH`, and `DELETE` on `/api/v1/projects` with name, type, providers, and monthlyEstimateUsd. The dashboard UI SHALL invoke PATCH and DELETE when the user edits or removes a project.

#### Scenario: Update project providers
- **WHEN** user PATCHes project providers from `[aws]` to `[aws, vercel]`
- **THEN** API returns 200 with updated provider list

#### Scenario: Delete project
- **WHEN** user DELETEs an owned project (via UI or API)
- **THEN** API returns 204 and project no longer appears in dashboard list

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

### Requirement: Credit account edit UI
The dashboard SHALL allow authenticated users to edit an existing credit account's label, balance, and consumed values via `PATCH /api/v1/credit-accounts/{id}`.

#### Scenario: Edit account from provider card
- **WHEN** user opens edit on a provider card, changes balance, and saves
- **THEN** API returns 200 and the card reflects updated values after dashboard refresh

#### Scenario: Edit account validation error
- **WHEN** user submits negative balance
- **THEN** UI shows error message and does not close the edit form

### Requirement: Credit account delete UI
The dashboard SHALL allow authenticated users to delete a credit account via `DELETE /api/v1/credit-accounts/{id}` after confirmation.

#### Scenario: Delete account with confirmation
- **WHEN** user confirms delete on a provider card
- **THEN** API returns 204 and the account no longer appears in the provider grid after refresh

#### Scenario: Cancel delete
- **WHEN** user dismisses the delete confirmation
- **THEN** no API call is made and the account remains visible

### Requirement: Project edit UI
The dashboard SHALL allow authenticated users to edit an existing project's name, type, monthly estimate, and providers via `PATCH /api/v1/projects/{id}`.

#### Scenario: Edit project from list
- **WHEN** user edits project name and monthly estimate and saves
- **THEN** API returns 200 and the project list and KPIs reflect changes after refresh

### Requirement: Project delete UI
The dashboard SHALL allow authenticated users to delete a project via `DELETE /api/v1/projects/{id}` after confirmation.

#### Scenario: Delete project with confirmation
- **WHEN** user confirms delete on a project row
- **THEN** API returns 204 and active project count decreases after refresh

