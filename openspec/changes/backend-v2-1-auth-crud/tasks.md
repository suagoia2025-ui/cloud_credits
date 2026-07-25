## 1. OpenSpec

- [x] 1.1 Create change `backend-v2-1-auth-crud`
- [x] 1.2 Write proposal.md
- [x] 1.3 Write design.md and capability specs
- [x] 1.4 Validate change with `openspec validate backend-v2-1-auth-crud`

## 2. Database & RLS

- [ ] 2.1 Add `workspaces` table and `workspace_id` FK columns
- [ ] 2.2 Alembic migration for schema changes
- [ ] 2.3 RLS policies on credit_accounts, projects, security_checks
- [ ] 2.4 Backfill seed data to demo workspace
- [ ] 2.5 Session var `app.current_workspace_id` in DB dependency

## 3. Auth (JWT)

- [ ] 3.1 Supabase JWT validation in `backend/app/core/security.py`
- [ ] 3.2 `get_current_user` and `get_workspace` FastAPI dependencies
- [ ] 3.3 Protect dashboard and write routes; keep `/health` and `/programs` public
- [ ] 3.4 Supabase client setup in Next.js (`@supabase/ssr`)
- [ ] 3.5 `/login` page + auth middleware + logout in header

## 4. Write API

- [ ] 4.1 `POST/PATCH/DELETE /api/v1/credit-accounts`
- [ ] 4.2 `POST/PATCH/DELETE /api/v1/projects`
- [ ] 4.3 `PATCH /api/v1/security-checks/{id}`
- [ ] 4.4 Scope `GET /api/v1/dashboard` by workspace_id
- [ ] 4.5 Pydantic request schemas + domain validation

## 5. Frontend

- [ ] 5.1 API client: Bearer token from Supabase session
- [ ] 5.2 Credit account create/edit form (modal or page)
- [ ] 5.3 Project form stub or inline edit
- [ ] 5.4 Security check toggle in widget
- [ ] 5.5 Update `.env.example` with Supabase vars

## 6. Verify

- [ ] 6.1 Integration test: two users cannot read each other's accounts
- [ ] 6.2 Manual: login → create account → dashboard updates
- [ ] 6.3 `npm run build` + backend tests pass
- [ ] 6.4 Deploy docs: Railway + Vercel env checklist
