## Context

Production (`prod-deploy-v1`) delivers create flows for credit accounts and projects. Backend write routes (`PATCH`/`DELETE`) and living spec `credit-crud` already define API behavior; only **frontend communication + UI** are missing.

Stack unchanged: Next.js 14 client components → Railway FastAPI → Supabase Postgres with workspace RLS.

## Goals / Non-Goals

**Goals:**
- Complete the CRUD loop for credit accounts and projects from the dashboard
- Reuse existing API client patterns (`fetchJson`, `ApiError`, `getBrowserAccessToken`)
- Refresh server-rendered dashboard after mutations (`router.refresh()`)
- Confirm destructive deletes before calling API
- Surface API errors inline (401, validation, network)

**Non-Goals:**
- Backend route changes (already implemented)
- Security check toggle UI (separate change)
- Optimistic UI / SWR — keep server refresh pattern from create forms
- Edit provider on credit account (provider is immutable after create)

## Decisions

### 1. Extend `lib/api/client.ts` with PATCH/DELETE helpers
**Why:** Single fetch layer; same error shape as create.
**Contract:**
```typescript
updateCreditAccount(id, partial, token) → PATCH /api/v1/credit-accounts/{id}
deleteCreditAccount(id, token)         → DELETE /api/v1/credit-accounts/{id}
updateProject(id, partial, token)      → PATCH /api/v1/projects/{id}
deleteProject(id, token)                 → DELETE /api/v1/projects/{id}
```
**Note:** `{id}` is the account/project `external_id` returned as `id` in API responses.

### 2. Client components on cards (not server actions)
**Why:** Matches `CreditAccountForm` / `ProjectForm`; browser holds Supabase session for Bearer token.
**Pattern:** `"use client"` wrappers or convert cards to client components with edit/delete affordances.

### 3. Edit UX: inline expandable form on card
**Why:** Consistent with create forms (`GlassCard` + fields); minimal new abstractions.
**Credit account editable fields:** `label`, `balance`, `consumed` (not `provider`).
**Project editable fields:** `name`, `type`, `monthlyEstimateUsd`, `providers[]`.

### 4. Delete UX: confirm then DELETE
**Why:** Prevent accidental data loss.
**Pattern:** Native `confirm()` for MVP (no new dialog component); show error on failure.

### 5. Dashboard refresh after mutation
**Why:** KPIs (total credits, monthly burn, active projects) are computed server-side in `GET /api/v1/dashboard`.
**Pattern:** `router.refresh()` on success — same as create forms.

### 6. Workspace isolation unchanged
**Why:** API already scopes PATCH/DELETE by workspace; no frontend changes needed beyond auth token.
**Verify:** Extend integration test or manual prod check — user B cannot PATCH user A's `external_id`.

### 7. No new env vars or deploy changes
**Why:** Uses existing `NEXT_PUBLIC_API_URL`, CORS, JWKS auth from prod-deploy.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Double-submit on slow network | Disable buttons while `loading` |
| Stale card after failed edit | Keep form open; show `ApiError` message |
| Provider change requested | Out of scope — document as immutable |

## Migration Plan

1. Ship frontend-only change; redeploy Vercel (no Railway migration)
2. No database migration
3. Rollback: revert frontend deploy; create flows unaffected

## Open Questions

- _(none — scope locked to edit/delete UI)_
