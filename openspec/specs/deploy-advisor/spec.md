# deploy-advisor Specification

## Purpose
TBD - created by archiving change deploy-advisor-v1. Update Purpose after archive.
## Requirements
### Requirement: Deploy advisor wizard at /deploy
The system SHALL provide a multi-step deploy advisor wizard at `/deploy` for authenticated users, replacing the Coming Soon stub.

#### Scenario: Authenticated user opens deploy advisor
- **WHEN** logged-in user navigates to `/deploy`
- **THEN** system displays step 1 of the wizard (workload profile) instead of Coming Soon

#### Scenario: Unauthenticated user redirected
- **WHEN** user without session navigates to `/deploy`
- **THEN** system redirects to `/login`

### Requirement: Wizard collects workload profile and requirements
The wizard SHALL collect workload type, environment, component needs (frontend, backend, database, auth), traffic tier, and security sensitivity before showing results.

#### Scenario: User completes wizard steps
- **WHEN** user selects full-stack workload, production environment, all components, and submits step 2
- **THEN** system advances to results step with recommendations for each selected component layer

#### Scenario: User navigates back
- **WHEN** user clicks back from step 2 to step 1
- **THEN** previously entered values are preserved

### Requirement: Recommendation engine produces per-layer advice
The system SHALL use a deterministic rule-based function `recommendDeploy(input, workspaceContext)` returning per-layer provider recommendations for GCP, AWS, Vercel, Railway, and Supabase.

#### Scenario: Static site recommendation
- **WHEN** user selects static-site workload with frontend only and low traffic
- **THEN** frontend layer recommends Vercel with rationale referencing static hosting fit

#### Scenario: Full-stack with database and auth
- **WHEN** user selects full-stack with database and auth enabled
- **THEN** results include frontend, backend, database, and auth layers each with a provider and rationale

#### Scenario: Lab environment isolation warning
- **WHEN** user selects lab or security environment with security-sensitive flag
- **THEN** results include warnings recommending isolated accounts and avoiding production credit pools on AWS/GCP

### Requirement: Recommendations reflect workspace credit context
The advisor SHALL incorporate the user's workspace credit accounts and runway from dashboard data when scoring credit fit.

#### Scenario: Provider with healthy credits
- **WHEN** user has remaining balance on Vercel above zero
- **THEN** Vercel layer recommendation shows `creditFit: good` when Vercel is selected

#### Scenario: No credits registered for provider
- **WHEN** recommended provider has no credit account in the workspace
- **THEN** layer shows `creditFit: none` and a warning to register credits on the dashboard

#### Scenario: Low runway global warning
- **WHEN** workspace runway is below 30 days
- **THEN** results include a summary warning about limited runway

### Requirement: Deploy advisor unit tests
The recommendation engine SHALL have unit tests covering at least static site, full-stack, lab isolation, and no-credits cases.

#### Scenario: Tests pass locally
- **WHEN** developer runs the frontend unit test command for deploy advisor
- **THEN** all recommendation rule tests pass

