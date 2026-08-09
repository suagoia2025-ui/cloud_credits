## 1. OpenSpec

- [x] 1.1 Validate change with `openspec validate challenges-tracker-v1`
- [x] 1.2 Fast-forward spec: design.md, spec deltas, tasks.md

## 2. Data layer (backend)

- [x] 2.1 Add `Challenge` SQLAlchemy model + register in `models/__init__.py` and `Workspace` relationship
- [x] 2.2 Add Pydantic schemas: `ChallengeCreate`, `ChallengeUpdate`, `ChallengeResponse`
- [x] 2.3 Implement `ChallengeService` (list, create, update, delete) scoped by workspace
- [x] 2.4 Add `migrate_v22.py` — create `challenges` table, indexes, RLS policy
- [x] 2.5 Wire migration in Docker dev startup / document prod operator step

## 3. API layer (backend)

- [x] 3.1 Add `routers/challenges.py` — GET/POST/PATCH/DELETE `/api/v1/challenges`
- [x] 3.2 Register router in `main.py`
- [x] 3.3 Extend `test_workspace_isolation.py` — challenge list/PATCH/DELETE cross-user → 404

## 4. Frontend types & API client (communication)

- [x] 4.1 Add `Challenge`, `ChallengeStatus`, `ChallengeCategory` to `types/cloud.ts`
- [x] 4.2 Add `getChallenges`, `createChallenge`, `updateChallenge`, `deleteChallenge` to `lib/api/client.ts`

## 5. Challenges UI (communication)

- [x] 5.1 Replace `ComingSoon` in `app/challenges/page.tsx` — server fetch challenges + optional prefill from searchParams
- [x] 5.2 `ChallengeTracker` — provider/status filters, empty state
- [x] 5.3 `ChallengeForm` — create with all fields
- [x] 5.4 `ChallengeCard` — edit/delete, deadline warning badge (≤7 days)
- [x] 5.5 `ProgramList` — "Track" link to `/challenges?programId=…` with prefill params

## 6. Verify

- [x] 6.1 Local Docker: run `migrate_v22`, create/edit/delete challenge
- [ ] 6.2 Local Docker: track from directory prefill works
- [x] 6.3 Integration tests pass (`test_workspace_isolation` challenge cases)
- [x] 6.4 `npm run lint` && `npm run build` pass
- [ ] 6.5 Prod: run migration on Supabase + redeploy Railway/Vercel + smoke `/challenges`

## Acceptance criteria

- [x] `/challenges` shows functional tracker (not Coming Soon)
- [x] CRUD isolated per workspace (API 404 cross-user)
- [x] Status pipeline and deadline warnings visible in UI
- [x] Directory Track prefill creates challenge with program metadata
- [x] Supports GCP, AWS, Vercel, Railway, Supabase providers
