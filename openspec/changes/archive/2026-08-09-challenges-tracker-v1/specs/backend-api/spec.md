## ADDED Requirements

### Requirement: Challenges CRUD endpoints
The API SHALL expose authenticated CRUD on `/api/v1/challenges` scoped to the user's workspace.

#### Scenario: List challenges
- **WHEN** authenticated user requests `GET /api/v1/challenges`
- **THEN** API returns 200 with array of challenges for that workspace only

#### Scenario: Create challenge
- **WHEN** authenticated user POSTs valid challenge payload
- **THEN** API returns 201 with created challenge including generated `id` (external_id)

#### Scenario: Update challenge status
- **WHEN** authenticated user PATCHes `{ "status": "completed" }` on owned challenge
- **THEN** API returns 200 with updated challenge

#### Scenario: Delete challenge
- **WHEN** authenticated user DELETEs owned challenge
- **THEN** API returns 204

#### Scenario: Cross-workspace challenge rejected
- **WHEN** user PATCHes or DELETEs a challenge id belonging to another workspace
- **THEN** API returns 404
