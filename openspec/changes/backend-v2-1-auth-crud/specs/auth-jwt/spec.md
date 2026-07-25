## ADDED Requirements

### Requirement: API validates Supabase JWT on protected routes
The API SHALL validate `Authorization: Bearer <jwt>` on all routes except `/health` and read-only `/api/v1/programs`.

#### Scenario: Valid token accepted
- **WHEN** client sends a valid non-expired Supabase JWT
- **THEN** API processes the request and attaches `user_id` to the request context

#### Scenario: Missing token rejected
- **WHEN** client requests `GET /api/v1/dashboard` without Authorization header
- **THEN** API responds with status 401 and error body

#### Scenario: Expired token rejected
- **WHEN** client sends an expired JWT
- **THEN** API responds with status 401

### Requirement: Next.js login page authenticates via Supabase
The frontend SHALL provide `/login` using Supabase Auth (email + password) and redirect to dashboard on success.

#### Scenario: Successful login
- **WHEN** user submits valid credentials on `/login`
- **THEN** user is redirected to `/` with an active session

#### Scenario: Unauthenticated dashboard access
- **WHEN** unauthenticated user navigates to `/`
- **THEN** user is redirected to `/login`

### Requirement: Logout clears session
The frontend SHALL provide logout that clears Supabase session and redirects to `/login`.

#### Scenario: User logs out
- **WHEN** user clicks logout in the header
- **THEN** session is cleared and user lands on `/login`
