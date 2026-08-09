## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Credit entry forms submit to write API
The dashboard SHALL provide UI to create, update, and delete credit accounts and projects, submitting to write endpoints with auth token. The challenges tracker SHALL provide the same write pattern for challenges.

#### Scenario: Create account from UI
- **WHEN** user submits new credit account form with valid data
- **THEN** account appears in provider grid after successful API response

#### Scenario: Create challenge from tracker UI
- **WHEN** user submits new challenge form with valid data
- **THEN** challenge appears in list after successful API response and page refresh
