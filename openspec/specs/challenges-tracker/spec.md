# challenges-tracker Specification

## Purpose
Workspace-scoped tracker at `/challenges` for legal cloud credit programs, hackathons, and eligibility pipelines — CRUD, status workflow, deadline warnings, and directory prefill.

## Requirements

### Requirement: Challenges tracker page at /challenges
The system SHALL provide an authenticated challenges tracker at `/challenges` replacing the Coming Soon stub, listing workspace-scoped challenges with filters and CRUD actions.

#### Scenario: Authenticated user opens challenges tracker
- **WHEN** logged-in user navigates to `/challenges`
- **THEN** system displays their challenge list (or empty state) instead of Coming Soon

#### Scenario: Unauthenticated user redirected
- **WHEN** user without session navigates to `/challenges`
- **THEN** system redirects to `/login`

### Requirement: Challenge status pipeline
Each challenge SHALL have a status: `interested`, `applied`, `in_progress`, `completed`, `expired`, or `skipped`.

#### Scenario: User advances challenge status
- **WHEN** user updates a challenge from `applied` to `in_progress` via edit UI
- **THEN** API returns 200 and list reflects new status after refresh

### Requirement: Challenge deadline warnings
The tracker UI SHALL highlight challenges with deadline within 7 days.

#### Scenario: Upcoming deadline badge
- **WHEN** challenge deadline is 5 days away and status is not `completed` or `expired`
- **THEN** challenge card displays a warning badge

### Requirement: Directory program prefill
The directory SHALL offer a Track action linking to `/challenges` with query parameters to pre-fill title, provider, URL, and programId from a catalog program.

#### Scenario: Track from directory program
- **WHEN** user clicks Track on an AWS Activate program card
- **THEN** challenges page opens create form pre-filled with program metadata

### Requirement: Five cloud providers supported
Challenges SHALL support provider values GCP, AWS, Vercel, Railway, and Supabase.

#### Scenario: Filter by provider
- **WHEN** user filters challenges by provider `gcp`
- **THEN** list shows only GCP-tagged challenges
