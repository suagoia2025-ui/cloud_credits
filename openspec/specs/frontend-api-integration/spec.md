# frontend-api-integration Specification

## Purpose
Define how the Next.js frontend loads dashboard and directory data from the FastAPI backend, attaches Supabase session tokens, applies CSP for external connections, and handles API failures without showing misleading mock data to authenticated users.
## Requirements
### Requirement: Frontend loads dashboard from API when configured
When `NEXT_PUBLIC_API_URL` is set, the dashboard page SHALL fetch from `GET /api/v1/dashboard` on the server **with the user's Supabase access token** in the `Authorization` header.

#### Scenario: API available with auth
- **WHEN** user is logged in and API responds 200
- **THEN** dashboard renders workspace-scoped data from API

#### Scenario: New user sees empty workspace
- **WHEN** authenticated user has no credit accounts in their workspace
- **THEN** dashboard renders zero KPIs and an empty provider grid (not v1 mock data)

#### Scenario: Authenticated API failure shows empty state
- **WHEN** user is logged in but API request fails or times out
- **THEN** dashboard renders an empty workspace state and SHALL NOT render v1 mock data

#### Scenario: Unauthenticated dashboard access blocked
- **WHEN** unauthenticated user navigates to `/`
- **THEN** frontend redirects to `/login` without calling dashboard API

#### Scenario: Mock fallback only without session (legacy demo)
- **WHEN** `NEXT_PUBLIC_API_URL` is unset and Supabase is not configured
- **THEN** dashboard MAY render v1 mock data for offline/demo use

### Requirement: Directory loads programs from API when configured
When `NEXT_PUBLIC_API_URL` is set, `/directory` SHALL fetch programs from public `GET /api/v1/programs` (no auth token required).

#### Scenario: Directory API fetch
- **WHEN** API is available
- **THEN** directory page lists programs from API

### Requirement: API client attaches Bearer token
The frontend API client SHALL include `Authorization: Bearer <access_token>` on all authenticated requests.

#### Scenario: Token forwarded on server fetch
- **WHEN** server component fetches dashboard data for logged-in user
- **THEN** request includes Authorization header with Supabase access token

### Requirement: Credit entry forms submit to write API
The dashboard SHALL provide UI to create, **update**, and **delete** credit accounts and projects, submitting to write endpoints with auth token. The challenges tracker SHALL provide the same write pattern for challenges.

#### Scenario: Create account from UI
- **WHEN** user submits new credit account form with valid data
- **THEN** account appears in provider grid after successful API response

#### Scenario: Update account from UI
- **WHEN** user saves edits on an existing provider card
- **THEN** account values update after successful PATCH and dashboard refresh

#### Scenario: Delete project from UI
- **WHEN** user confirms delete on a project row
- **THEN** project is removed from the list after successful DELETE and dashboard refresh

#### Scenario: Create challenge from tracker UI
- **WHEN** user submits new challenge form with valid data
- **THEN** challenge appears in list after successful API response and page refresh

### Requirement: Frontend CSP allows Supabase and API connections
The Next.js security headers SHALL include a `connect-src` directive that allows fetch/WebSocket connections to the configured Supabase project URL and API URL from environment variables, including **production** Vercel/Railway/Supabase origins.

#### Scenario: Login reaches Supabase Auth
- **WHEN** user submits credentials on `/login`
- **THEN** browser is allowed to connect to `{NEXT_PUBLIC_SUPABASE_URL}/auth/v1/*` without CSP violation

#### Scenario: Production login reaches Supabase Auth
- **WHEN** user submits credentials on production Vercel URL
- **THEN** browser connects to Supabase Auth without CSP violation

#### Scenario: Dashboard reaches API
- **WHEN** server or client fetches `{NEXT_PUBLIC_API_URL}/api/v1/*`
- **THEN** browser is allowed to connect without CSP violation

#### Scenario: Production dashboard reaches Railway API
- **WHEN** client POSTs to production `NEXT_PUBLIC_API_URL` from Vercel origin
- **THEN** request succeeds without CSP violation when env vars were set at build time

### Requirement: Local environment file split
Local development SHALL use separate env files for frontend and backend.

#### Scenario: Frontend env
- **WHEN** developer runs `npm run dev`
- **THEN** Next.js reads `.env.local` containing only `NEXT_PUBLIC_*` variables (Supabase URL, anon key, API URL)

#### Scenario: Backend env via Docker Compose
- **WHEN** developer runs `docker compose up`
- **THEN** API service loads `backend/.env` via `env_file` and overrides `DATABASE_URL` for the Docker network host `db`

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

### Requirement: Frontend loads challenges from API
When `NEXT_PUBLIC_API_URL` is set, `/challenges` SHALL fetch from `GET /api/v1/challenges` on the server with the user's Supabase access token.

#### Scenario: Challenges page with auth
- **WHEN** logged-in user opens `/challenges` and API responds 200
- **THEN** page renders workspace-scoped challenge list from API

#### Scenario: Empty challenges for new user
- **WHEN** authenticated user has no challenges yet
- **THEN** page renders empty state with option to add first challenge

### Requirement: API client challenge mutations
The frontend API client SHALL expose `getChallenges`, `createChallenge`, `updateChallenge`, and `deleteChallenge` helpers returning `{ data, error }` consistent with project helpers.

#### Scenario: Create challenge from client
- **WHEN** client calls `createChallenge(payload, token)`
- **THEN** request is `POST /api/v1/challenges` with Authorization header and JSON body

#### Scenario: Delete challenge from client
- **WHEN** client calls `deleteChallenge(id, token)`
- **THEN** request is `DELETE /api/v1/challenges/{id}` and succeeds on 204

