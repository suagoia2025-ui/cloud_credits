## Context

`deploy-advisor-v1` shipped the `/deploy` wizard. `/challenges` remains a **Coming Soon** stub while `/directory` exposes a **global read-only** program catalog (`GET /api/v1/programs`).

Challenges Tracker v1 adds **workspace-scoped user challenges** — personal tracking of hackathons, education programs, startup credits, and events across **GCP, AWS, Vercel, Railway, and Supabase** — with the same CRUD + RLS patterns as projects.

## Goals / Non-Goals

**Goals:**
- PostgreSQL `challenges` table with workspace FK + RLS
- Authenticated CRUD API (`/api/v1/challenges`)
- Tracker UI at `/challenges` with filters, deadlines, status pipeline
- Optional prefill from directory via query params (`?programId=…`)
- Integration tests for workspace isolation
- Migration `migrate_v22.py` (local Docker + prod operator run)

**Non-Goals:**
- Scrapers / auto-ingestion of external listings
- Email, push, or calendar reminders
- Dashboard KPI widget for challenges
- Billing sync on challenge completion
- Including challenges in `GET /api/v1/dashboard` response (v2 optional)

## Decisions

### 1. Separate `challenges` table (not extend `credit_programs`)
**Why:** Programs are global reference data; challenges are per-user workspace state (status, notes, deadline).
**Alternative:** JSON column on workspace — rejected (no RLS granularity, poor query/filter).

### 2. API contract mirrors projects CRUD
**Why:** Proven pattern from `credit-project-edit-v1`; same auth, error shapes, external_id as public `id`.

```yaml
GET    /api/v1/challenges           → list (workspace-scoped)
POST   /api/v1/challenges           → create
PATCH  /api/v1/challenges/{id}      → partial update
DELETE /api/v1/challenges/{id}      → 204
```

### 3. Challenge schema
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | internal |
| `external_id` | string | API `id`, unique per workspace |
| `workspace_id` | UUID FK | RLS |
| `title` | string | required |
| `provider_id` | FK providers | gcp/aws/vercel/railway/supabase |
| `category` | enum string | hackathon, education, startup, event, referral, other |
| `status` | enum string | interested, applied, in_progress, completed, expired, skipped |
| `deadline` | date nullable | UI warns if ≤7 days |
| `official_url` | string nullable | |
| `notes` | text nullable | |
| `program_id` | string nullable | soft link to `credit_programs.id` (no FK — global catalog) |

### 4. RLS via `migrate_v22.py`
**Why:** Extend v2.1 pattern; add `challenges` to RLS policy set.
**Pattern:** Same `workspace_isolation` policy as projects; register model in `Base.metadata.create_all`.

### 5. Frontend: server list + client CRUD
**Why:** Matches dashboard/projects pattern.
- `app/challenges/page.tsx` — server fetch `GET /api/v1/challenges` with token
- `ChallengeTracker` client — filters, form, cards with edit/delete
- `router.refresh()` after mutations

### 6. Directory → Track prefill
**Why:** Closes loop between discovery and tracking.
**Pattern:** `ProgramList` adds "Track" link → `/challenges?programId={id}&title=…&provider=…&url=…`
Challenge form reads searchParams on mount to pre-fill (client wrapper or page passes props).

### 7. Deadline UX
**Why:** Core value of tracker vs static directory.
- ≤7 days: warning badge (amber)
- past deadline + status not completed/expired: suggest updating status

### 8. Prod migration
**Why:** New table requires operator run on Supabase before API deploy uses routes.
**Steps:** Run `migrate_v22.py` on prod DB → deploy Railway API → deploy Vercel frontend.

## Component structure

```
backend/app/domain/models/challenge.py
backend/app/domain/services/challenge_service.py
backend/app/api/v1/routers/challenges.py
backend/app/scripts/migrate_v22.py

components/challenges/
  challenge-tracker.tsx      # client shell: filters + list
  challenge-form.tsx         # create (inline expand)
  challenge-card.tsx         # row with edit/delete + deadline badge

app/challenges/page.tsx      # server fetch + prefill from searchParams
lib/api/client.ts            # getChallenges, create/update/deleteChallenge
types/cloud.ts               # Challenge types
```

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Prod migration forgotten | Document in tasks + run_prod if needed |
| `program_id` orphan if program removed from seed | Nullable string, no FK; UI still works |
| Empty tracker for new users | Empty state + CTA; link from directory |

## Migration Plan

1. Ship backend migration + API + frontend
2. Operator: `migrate_v22` on Supabase Postgres
3. Redeploy Railway + Vercel
4. Rollback: revert deploys; table harmless if unused

## Open Questions

- _(none — v1 scope locked)_
