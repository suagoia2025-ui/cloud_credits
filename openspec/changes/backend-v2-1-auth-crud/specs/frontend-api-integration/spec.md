## MODIFIED Requirements

### Requirement: Frontend loads dashboard from API when configured
When `NEXT_PUBLIC_API_URL` is set, the dashboard page SHALL fetch from `GET /api/v1/dashboard` on the server **with the user's Supabase access token** in the Authorization header.

#### Scenario: API available with auth
- **WHEN** user is logged in and API responds 200
- **THEN** dashboard renders workspace-scoped data from API

#### Scenario: API unavailable fallback
- **WHEN** API URL is set but request fails or times out
- **THEN** dashboard renders v1 mock data without error page

#### Scenario: Unauthenticated no API call
- **WHEN** user is not logged in
- **THEN** frontend redirects to `/login` without calling dashboard API

### Requirement: Directory loads programs from API when configured
When `NEXT_PUBLIC_API_URL` is set, `/directory` SHALL fetch programs from public `GET /api/v1/programs` (no auth token required).

#### Scenario: Directory API fetch
- **WHEN** API is available
- **THEN** directory page lists programs from API

## ADDED Requirements

### Requirement: Credit entry forms submit to write API
The dashboard SHALL provide UI to create and edit credit accounts, submitting to write endpoints with auth token.

#### Scenario: Create account from UI
- **WHEN** user submits new credit account form with valid data
- **THEN** account appears in provider grid after successful API response

### Requirement: API client attaches Bearer token
The frontend API client SHALL include `Authorization: Bearer <access_token>` on all authenticated requests.

#### Scenario: Token forwarded on server fetch
- **WHEN** server component fetches dashboard data for logged-in user
- **THEN** request includes Authorization header with Supabase access token
