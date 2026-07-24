# frontend-api-integration Specification

## Purpose
TBD - created by archiving change backend-v2-api. Update Purpose after archive.
## Requirements
### Requirement: Frontend loads dashboard from API when configured
When `NEXT_PUBLIC_API_URL` is set, the dashboard page SHALL fetch from `GET /api/v1/dashboard` on the server.

#### Scenario: API available
- **WHEN** `NEXT_PUBLIC_API_URL=http://localhost:8000` and API responds 200
- **THEN** dashboard renders data from API response

#### Scenario: API unavailable fallback
- **WHEN** API URL is set but request fails or times out
- **THEN** dashboard renders v1 mock data without error page

### Requirement: Directory loads programs from API when configured
When `NEXT_PUBLIC_API_URL` is set, `/directory` SHALL fetch programs from `GET /api/v1/programs`.

#### Scenario: Directory API fetch
- **WHEN** API is available
- **THEN** directory page lists programs from API

