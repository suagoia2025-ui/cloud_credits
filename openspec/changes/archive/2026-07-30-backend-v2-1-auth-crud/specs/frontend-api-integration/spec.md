## MODIFIED Requirements

### Requirement: Frontend loads dashboard from API when configured
When `NEXT_PUBLIC_API_URL` is set, the dashboard page SHALL fetch from `GET /api/v1/dashboard` on the server **with the user's Supabase access token** in the Authorization header.

#### Scenario: API available with auth
- **WHEN** user is logged in and API responds 200
- **THEN** dashboard renders workspace-scoped data from API

#### Scenario: New user sees empty workspace
- **WHEN** authenticated user has no credit accounts in their workspace
- **THEN** dashboard renders zero KPIs and an empty provider grid (not v1 mock data)

#### Scenario: Authenticated API failure shows empty state
- **WHEN** user is logged in but API request fails or times out
- **THEN** dashboard renders an empty workspace state and SHALL NOT render v1 mock data

#### Scenario: Unauthenticated no API call
- **WHEN** user is not logged in
- **THEN** frontend redirects to `/login` without calling dashboard API

### Requirement: Directory loads programs from API when configured
When `NEXT_PUBLIC_API_URL` is set, `/directory` SHALL fetch programs from public `GET /api/v1/programs` (no auth token required).

#### Scenario: Directory API fetch
- **WHEN** API is available
- **THEN** directory page lists programs from API
