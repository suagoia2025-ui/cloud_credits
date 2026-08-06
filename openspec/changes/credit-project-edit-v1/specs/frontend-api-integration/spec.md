## ADDED Requirements

### Requirement: API client update and delete mutations
The frontend API client SHALL expose authenticated `PATCH` and `DELETE` helpers for credit accounts and projects, returning `{ data, error }` consistent with create helpers.

#### Scenario: Update credit account from client
- **WHEN** client calls `updateCreditAccount(id, { balance: 500 }, token)`
- **THEN** request is `PATCH /api/v1/credit-accounts/{id}` with Authorization header and JSON body

#### Scenario: Delete project from client
- **WHEN** client calls `deleteProject(id, token)`
- **THEN** request is `DELETE /api/v1/projects/{id}` with Authorization header and returns without error on 204

#### Scenario: Mutation error surfaced
- **WHEN** API returns 401 or 422 on PATCH
- **THEN** client returns `{ data: null, error: { status, message } }` for UI display

## MODIFIED Requirements

### Requirement: Credit entry forms submit to write API
The dashboard SHALL provide UI to create, **update**, and **delete** credit accounts and projects, submitting to write endpoints with auth token.

#### Scenario: Create account from UI
- **WHEN** user submits new credit account form with valid data
- **THEN** account appears in provider grid after successful API response

#### Scenario: Update account from UI
- **WHEN** user saves edits on an existing provider card
- **THEN** account values update after successful PATCH and dashboard refresh

#### Scenario: Delete project from UI
- **WHEN** user confirms delete on a project row
- **THEN** project is removed from the list after successful DELETE and dashboard refresh
