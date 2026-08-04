## 1. OpenSpec

- [x] 1.1 Create change `backend-v2-1-auth-crud`
- [x] 1.2 Write proposal.md
- [x] 1.3 Write design.md and capability specs
- [x] 1.4 Validate change with `openspec validate backend-v2-1-auth-crud`

## 2. Database & RLS

- [x] 2.1 Add `workspaces` table and `workspace_id` FK columns
- [x] 2.2 Migration script `migrate_v21.py` (Alembic-ready follow-up)
- [x] 2.3 RLS policies on credit_accounts, projects, security_checks
- [x] 2.4 Backfill seed data to demo workspace
- [x] 2.5 Session var `app.current_workspace_id` in DB dependency
- [x] 2.6 Drop legacy global unique indexes; cleanup orphan v2 rows; composite PK on security_checks

## 3. Auth (JWT)

- [x] 3.1 Supabase JWT validation in `backend/app/core/security.py` (HS256 + Legacy Secret)
- [x] 3.2 `get_current_user` and `get_workspace` FastAPI dependencies
- [x] 3.3 Protect dashboard and write routes; keep `/health` and `/programs` public
- [x] 3.4 Supabase client setup in Next.js (`@supabase/ssr`)
- [x] 3.5 `/login` page + auth middleware + logout in header

## 4. Write API

- [x] 4.1 `POST/PATCH/DELETE /api/v1/credit-accounts`
- [x] 4.2 `POST/PATCH/DELETE /api/v1/projects`
- [x] 4.3 `PATCH /api/v1/security-checks/{id}`
- [x] 4.4 Scope `GET /api/v1/dashboard` by workspace_id
- [x] 4.5 Pydantic request schemas + domain validation

## 5. Frontend

- [x] 5.1 API client: Bearer token from Supabase session
- [x] 5.2 Credit account create form
- [x] 5.3 Project create form + list on dashboard
- [x] 5.4 Security check toggle in widget
- [x] 5.5 Update `.env.example` and `backend/.env.example` with env split
- [x] 5.6 CSP `connect-src` for Supabase + API in `next.config.mjs`
- [x] 5.7 No mock fallback when user is authenticated (empty workspace instead)

## 6. Local dev & env

- [x] 6.1 `docker-compose.yml` loads `backend/.env` via `env_file`
- [x] 6.2 `AUTH_ENABLED=true` enforced in compose for local auth
- [x] 6.3 Document Supabase user creation (Dashboard → Users, Auto Confirm)

## 7. Verify

- [x] 7.1 Integration test: two users cannot read each other's accounts (`backend/tests/`)
- [x] 7.2 Manual: login → empty dashboard for new user
- [x] 7.3 Manual: login → create account → dashboard updates (credit + project forms)
- [x] 7.4 `npm run build` passes
- [x] 7.5 Deploy docs: Vercel + Supabase + optional Railway (`docs/deploy.md`)
