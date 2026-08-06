## 1. OpenSpec

- [x] 1.1 Validate change with `openspec validate credit-project-edit-v1`
- [x] 1.2 Fast-forward spec: design.md, spec deltas, tasks.md

## 2. API client (communication)

- [x] 2.1 Add `updateCreditAccount(id, partial, token)` → `PATCH /api/v1/credit-accounts/{id}`
- [x] 2.2 Add `deleteCreditAccount(id, token)` → `DELETE /api/v1/credit-accounts/{id}`
- [x] 2.3 Add `updateProject(id, partial, token)` → `PATCH /api/v1/projects/{id}`
- [x] 2.4 Add `deleteProject(id, token)` → `DELETE /api/v1/projects/{id}`

## 3. Credit account UI (communication)

- [x] 3.1 Convert `ProviderCard` to client component (or wrap) with edit/delete affordances
- [x] 3.2 Edit form: label, balance, consumed → `updateCreditAccount` → `router.refresh()`
- [x] 3.3 Delete with `confirm()` → `deleteCreditAccount` → `router.refresh()`
- [x] 3.4 Inline error display (401, validation, network)

## 4. Project UI (communication)

- [x] 4.1 Extract `ProjectCard` client component with edit/delete affordances
- [x] 4.2 Edit form: name, type, monthly estimate, providers → `updateProject` → `router.refresh()`
- [x] 4.3 Delete with `confirm()` → `deleteProject` → `router.refresh()`
- [x] 4.4 Wire `ProjectCard` in `app/(dashboard)/page.tsx`

## 5. Verify

- [x] 5.1 Local Docker: edit credit account → KPIs update after refresh
- [x] 5.2 Local Docker: delete project → active project count decreases
- [x] 5.3 Integration test: PATCH/DELETE isolated by workspace (extend `test_workspace_isolation.py`)
- [x] 5.4 Prod smoke (operator): edit + delete on Vercel after redeploy

## Acceptance criteria

- [x] User can edit label/balance/consumed on any owned credit account from dashboard
- [x] User can delete any owned credit account after confirmation
- [x] User can edit name/type/monthly/providers on any owned project
- [x] User can delete any owned project after confirmation
- [x] Mutations fail gracefully with visible error (no silent no-op)
- [x] Another user's data cannot be modified via guessed external_id (API 404)
