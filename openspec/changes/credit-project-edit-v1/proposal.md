## Why

Production deploy is complete: users can **create** credit accounts and projects, but cannot **edit** or **delete** them from the dashboard. The FastAPI backend already exposes `PATCH` and `DELETE` on `/api/v1/credit-accounts` and `/api/v1/projects`; the frontend API client and UI only implement `POST`.

Without edit/delete, stale balances and abandoned projects accumulate with no self-service correction path — a gap for daily FinOps use.

## What Changes

- Add API client helpers: `updateCreditAccount`, `deleteCreditAccount`, `updateProject`, `deleteProject`
- **Credit account UI**: edit label/balance/consumed on provider cards; delete with confirmation
- **Project UI**: edit name/type/monthly estimate/providers; delete with confirmation
- Refresh dashboard KPIs after mutations (`router.refresh()`)
- Error handling consistent with create forms (401, network, validation)
- Integration tests or extend existing isolation tests for PATCH/DELETE paths

## Capabilities

### New Capabilities

_(none — extends existing CRUD capabilities)_

### Modified Capabilities

- `credit-crud`: UI requirements for update/delete credit accounts and projects
- `frontend-api-integration`: client methods for PATCH/DELETE with Bearer token
- `dashboard-overview`: project cards and provider grid reflect edits after mutation

## Impact

- `lib/api/client.ts` — write helpers for PATCH/DELETE
- `components/dashboard/provider-card.tsx` — edit/delete actions
- `components/dashboard/` — project list item actions (new or extend page)
- `app/(dashboard)/page.tsx` — wire callbacks if needed
- `backend/tests/` — optional PATCH/DELETE integration coverage

## Non-Goals

- Security check toggle UI (separate change)
- Bulk edit, import/export, or audit log
- New backend endpoints (already implemented)
- Billing API integration or automatic balance sync
- Sign-up / user management
