## 1. OpenSpec

- [x] 1.1 Validate change with `openspec validate prod-deploy-v1`

## 2. Backend production startup

- [x] 2.1 Prod startup via `run_prod.sh` + Dockerfile target `production` (migrate only, no seed)
- [x] 2.2 Add `backend/scripts/run_prod.sh` and `run_dev.sh`
- [x] 2.3 Document Supabase `DATABASE_URL` with SSL in `backend/.env.example`

## 3. Railway (API)

- [x] 3.1 Add `backend/railway.toml` (Dockerfile target `production`, health `/health`)
- [x] 3.2 Railway env checklist in `docs/deploy.md`
- [x] 3.3 Add `backend/scripts/migrate_remote.sh` for one-shot Supabase migration (operator runs with DATABASE_URL)

## 4. Vercel (frontend)

- [x] 4.1 `npm run build` passes
- [x] 4.2 Vercel env vars documented in `docs/deploy.md` and `.env.example`
- [x] 4.3 CSP `connect-src` env-driven in `next.config.mjs` (works with prod URLs when vars set at build)

## 5. Security & CORS

- [x] 5.1 `ALLOWED_ORIGINS` documented for Vercel prod URL (comma-separated for previews)
- [x] 5.2 `.env*` gitignored; secrets only in platform dashboards
- [x] 5.3 CSP/HSTS headers unchanged in `next.config.mjs`

## 6. Verify (operator — post-deploy)

- [x] 6.1 `GET /health` on Railway returns 200
- [x] 6.2 Login on Vercel → dashboard loads from Railway API
- [x] 6.3 Create credit account on prod → persists in Supabase DB
- [x] 6.4 Two users on prod cannot see each other's data
