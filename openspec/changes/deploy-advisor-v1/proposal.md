## Why

Users track credits across **GCP, AWS, Vercel, Railway, and Supabase**, but `/deploy` is still a **Coming Soon** stub. When planning a new app or migrating a workload, they must manually guess which provider fits each layer (frontend, API, database, auth) and whether remaining credits and runway support that choice.

A **rule-based deploy advisor** closes the loop between FinOps data (dashboard) and deployment decisions — the original product promise in the README roadmap.

## What Changes

- Replace `/deploy` stub with a **multi-step wizard** (workload profile → requirements → results)
- Add **domain recommendation engine** (`lib/deploy/`) — pure TypeScript rules, no ML
- Load **workspace context** from existing `GET /api/v1/dashboard` (credit balances, runway, active projects)
- Show **per-layer recommendations** (frontend, backend, database, auth) with provider badge, rationale, and credit-fit warnings
- Factor in **environment type** (production, staging, lab, security) and **security sensitivity** (e.g. labs should not share prod accounts)
- Unit tests for recommendation rules
- Auth required on `/deploy` (same middleware pattern as dashboard)

## Capabilities

### New Capabilities

- `deploy-advisor`: wizard UX, input schema, recommendation engine, result presentation

### Modified Capabilities

- `dashboard-overview`: `/deploy` route delivers functional advisor (no longer Coming Soon stub)

## Impact

- `app/deploy/page.tsx` — server page with dashboard context + wizard shell
- `components/deploy/` — wizard steps, result cards (new)
- `lib/deploy/` — types, rules, `recommendDeploy()` pure function (new)
- `lib/deploy/recommend.test.ts` — unit tests (new)
- `types/cloud.ts` — optional shared types for wizard inputs/results
- `middleware.ts` — ensure `/deploy` requires auth (if not already covered)
- `README.md` — move deploy advisor from roadmap to shipped features (post-verify)

## Non-Goals

- New FastAPI endpoints or PostgreSQL tables (v1 is frontend + domain logic only)
- Real-time billing API pricing (AWS Cost Explorer, GCP Billing, etc.)
- Persisting wizard sessions or recommendation history
- One-click deploy, Terraform/CDK generation, or CI wiring
- Challenge tracker (`/challenges` remains stub)
- ML / LLM-based recommendations
