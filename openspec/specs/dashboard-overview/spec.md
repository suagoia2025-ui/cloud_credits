# dashboard-overview Specification

## Purpose
Define the main dashboard at `/`: KPI summary, provider credit grid, alerts, security posture, and quick actions. Requires authentication in v2.1; data is workspace-scoped from the API.
## Requirements
### Requirement: Dashboard displays consolidated cloud overview
The system SHALL render a dashboard page at `/` showing KPI summary cards, provider credit grid, alerts panel, security posture widget, and quick-action navigation stubs. Provider cards and project rows SHALL support edit and delete actions for the authenticated user's workspace data.

#### Scenario: Authenticated user opens dashboard
- **WHEN** logged-in user navigates to `/`
- **THEN** system displays total available credits, estimated monthly burn, runway projection, and active project count from their workspace

#### Scenario: New user sees empty dashboard
- **WHEN** logged-in user has no credit accounts yet
- **THEN** system displays zero KPIs and an empty provider grid with option to add first account

#### Scenario: Unauthenticated access redirected
- **WHEN** user without session navigates to `/`
- **THEN** system redirects to `/login`

#### Scenario: KPIs update after account edit
- **WHEN** user increases a credit account balance via edit UI
- **THEN** total available credits KPI increases after page refresh

#### Scenario: KPIs update after project delete
- **WHEN** user deletes a project via delete UI
- **THEN** active project count KPI decreases after page refresh

### Requirement: Dashboard supports five cloud providers
The dashboard SHALL support credit cards for GCP, AWS, Vercel, Railway, and Supabase when the user has accounts for those providers. Each card SHALL expose edit and delete controls.

#### Scenario: Provider grid renders user accounts
- **WHEN** user has credit accounts for multiple providers
- **THEN** each account appears as a card with name, balance, usage percentage, status badge, and edit/delete actions

### Requirement: Quick actions expose future modules
The dashboard SHALL provide navigation links to Directory (`/directory`), Deploy Advisor (`/deploy`), and Challenges (`/challenges`). The Deploy Advisor link SHALL route to a functional wizard (not a Coming Soon stub). The Challenges link SHALL route to a functional tracker (not a Coming Soon stub).

#### Scenario: User clicks deploy quick action
- **WHEN** user selects the Deploy Advisor quick-action link
- **THEN** system navigates to `/deploy` and displays the deploy advisor wizard

#### Scenario: User clicks challenges quick action
- **WHEN** user selects the Challenges quick-action link
- **THEN** system navigates to `/challenges` and displays the challenges tracker

#### Scenario: User clicks directory quick action
- **WHEN** user selects the Directory quick-action link
- **THEN** system navigates to `/directory` without full-page reload

