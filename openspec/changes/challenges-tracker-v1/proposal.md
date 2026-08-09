## Why

The **Directorio** (`/directory`) lists official credit programs (GCP, AWS, Vercel, Railway, Supabase), but users have no way to **track their own participation** — hackathons applied to, education programs in progress, startup credits pending approval, or upcoming deadlines.

`/challenges` is still a **Coming Soon** stub. Without a tracker, legal credit opportunities get lost after the first visit to the directory.

## What Changes

- Add workspace-scoped **`challenges`** entity (PostgreSQL + RLS + migration)
- Expose **`GET/POST/PATCH/DELETE /api/v1/challenges`** (authenticated, same patterns as projects)
- Replace `/challenges` stub with **tracker UI**: list, filters (provider, status), create/edit/delete
- Track **status pipeline**: `interested` → `applied` → `in_progress` → `completed` (plus `expired`, `skipped`)
- Support **deadline** field with visual warning when ≤7 days
- Optional **link to directory program** (`programId`) to pre-fill title, provider, URL from `/directory`
- Integration test: workspace isolation on challenge CRUD
- Frontend API client helpers mirroring project CRUD

## Capabilities

### New Capabilities

- `challenges-tracker`: data model, API, UI, deadline/status semantics

### Modified Capabilities

- `postgres-schema`: `challenges` table + workspace FK
- `rls-policies`: RLS on `challenges`
- `backend-api`: challenge CRUD routes
- `frontend-api-integration`: client fetch/mutations for challenges
- `dashboard-overview`: `/challenges` quick-action routes to functional tracker (not stub)

## Impact

- `backend/app/domain/models/challenge.py` — SQLAlchemy model
- `backend/app/domain/services/challenge_service.py` — CRUD service
- `backend/app/api/v1/routers/challenges.py` — REST routes
- `backend/app/scripts/migrate_v22.py` — table + RLS
- `backend/tests/test_workspace_isolation.py` — challenge isolation cases
- `types/cloud.ts` — `Challenge`, `ChallengeStatus`, `ChallengeCategory`
- `lib/api/client.ts` — list/create/update/delete challenges
- `components/challenges/` — list, form, card (edit/delete)
- `app/challenges/page.tsx` — server fetch + tracker UI
- `components/directory/program-list.tsx` — optional “Track” action linking to challenges with prefill (query param)

## Non-Goals

- Scrapers or automated ingestion of external hackathon listings
- Email/push/calendar deadline reminders (v2)
- Billing API sync or credit balance auto-update on completion
- Dashboard KPI widget for challenges (v2)
- Multi-user collaboration on a single challenge

## Challenge v1 data shape (contract)

```typescript
interface Challenge {
  id: string;
  title: string;
  provider: CloudProvider;
  category: "hackathon" | "education" | "startup" | "event" | "referral" | "other";
  status: "interested" | "applied" | "in_progress" | "completed" | "expired" | "skipped";
  deadline: string | null; // ISO date
  officialUrl: string | null;
  notes: string | null;
  programId: string | null; // optional link to credit_programs.id
}
```

Supported providers: **GCP, AWS, Vercel, Railway, Supabase**.
