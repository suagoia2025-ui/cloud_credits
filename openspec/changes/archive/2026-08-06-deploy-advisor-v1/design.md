## Context

`credit-project-edit-v1` and `prod-deploy-v1` delivered a production dashboard with workspace-scoped credits, projects, and KPIs. `/deploy` remains a **Coming Soon** stub linked from quick actions and header nav.

Deploy Advisor v1 is **frontend-only**: recommendation logic runs in TypeScript domain layer; workspace FinOps context comes from existing `GET /api/v1/dashboard` (server fetch with Bearer token).

Supported providers: **GCP, AWS, Vercel, Railway, Supabase**.

## Goals / Non-Goals

**Goals:**
- Multi-step wizard at `/deploy` replacing the stub
- Rule-based `recommendDeploy()` pure function in `lib/deploy/`
- Per-layer recommendations (frontend, backend, database, auth) with rationale and credit-fit warnings
- Use user's registered credit balances and runway to bias recommendations
- Unit tests for core recommendation rules
- Auth required (existing middleware — `/deploy` not in `PUBLIC_PATHS`)

**Non-Goals:**
- New FastAPI routes or DB tables
- Billing API pricing or live cost estimates
- Persisting wizard sessions
- IaC generation, one-click deploy, or CI integration
- ML/LLM recommendations
- Challenge tracker (`/challenges` stays stub)

## Decisions

### 1. Domain layer: `lib/deploy/recommend.ts`
**Why:** Pure functions are testable without React; matches `lib/utils/credits.ts` pattern.
**Contract:**
```typescript
interface DeployAdvisorInput {
  workloadType: "full-stack" | "static-site" | "api-only" | "workers";
  environment: ProjectType; // production | staging | lab | security
  needsFrontend: boolean;
  needsBackend: boolean;
  needsDatabase: boolean;
  needsAuth: boolean;
  trafficTier: "low" | "medium" | "high";
  securitySensitive: boolean;
}

interface WorkspaceContext {
  creditAccounts: CreditAccount[];
  summary: DashboardSummary;
}

interface LayerRecommendation {
  layer: "frontend" | "backend" | "database" | "auth";
  provider: CloudProvider;
  rationale: string;
  creditFit: "good" | "low" | "none";
  warnings: string[];
}

recommendDeploy(input, context) → { layers: LayerRecommendation[]; summaryWarnings: string[] }
```

### 2. Rule engine (deterministic, documented)
**Why:** Transparent recommendations users can trust; easy to extend in v2.

| Condition | Default bias |
|-----------|--------------|
| Static site + frontend only | **Vercel** frontend |
| Full-stack / API + frontend | **Vercel** frontend, **Railway** backend (low ops) |
| Database required | **Supabase** Postgres (RLS, auth synergy) |
| Auth required | **Supabase** Auth |
| Lab / security environment | Prefer **Railway** + **Supabase**; warn against burning **AWS/GCP** prod credits |
| High traffic tier | Warn on Railway; prefer **AWS/GCP** if user has `creditFit: good` balance |
| No credits registered for provider | `creditFit: none` + warning to add account on dashboard |
| Runway < 30 days | Global warning in `summaryWarnings` |

Rules pick the **best eligible provider** per layer; ties break by highest remaining balance among GCP, AWS, Vercel, Railway, Supabase.

### 3. Wizard UX: 3 steps, client state
**Why:** Progressive disclosure; matches create-form patterns (`GlassCard`, step buttons).

```
Step 1 — Perfil:     workload type, environment
Step 2 — Requisitos: component toggles, traffic tier, security-sensitive flag
Step 3 — Resultados: layer cards + credit context strip + "Reiniciar"
```

**Pattern:** `"use client"` `DeployWizard` receives `workspaceContext` from server page as props (no client fetch for context on v1).

### 4. Server page loads FinOps context once
**Why:** Same as dashboard — `getAccessToken()` + `getDashboardDataWithFallback()` in `app/deploy/page.tsx`.
**Pattern:** Pass `summary`, `creditAccounts`, `projects` into wizard; show empty-state hint if no credit accounts.

### 5. No new env vars or Railway changes
**Why:** Reuses `NEXT_PUBLIC_API_URL`, existing auth stack.
**Deploy:** Vercel-only frontend redeploy.

### 6. Unit tests via Vitest (minimal setup)
**Why:** No frontend test runner exists yet; Vitest is lightweight for pure TS in `lib/deploy/`.
**Scope:** 5–8 cases covering static site, full-stack, lab isolation, no-credits warning, high traffic.

## Component structure

```
app/deploy/page.tsx              # Server: SectionLayout + fetch context + DeployWizard
components/deploy/
  deploy-wizard.tsx              # Step state machine
  deploy-step-profile.tsx        # Step 1
  deploy-step-requirements.tsx   # Step 2
  deploy-results.tsx             # Step 3
  deploy-layer-card.tsx          # Single layer recommendation card
  deploy-credit-context.tsx      # Sidebar: runway, balances by provider
lib/deploy/
  types.ts                       # Input/output types
  recommend.ts                   # recommendDeploy()
  recommend.test.ts              # Vitest
```

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Rules feel simplistic | Show rationale text; v2 can add more rules |
| User has no credits | Still recommend stack; warn `creditFit: none` |
| Wizard state lost on refresh | Accept for v1; no persistence by design |
| Vitest adds devDependency | Minimal config only; tests run in CI optional v1 |

## Migration Plan

1. Implement frontend + domain layer
2. Redeploy Vercel only
3. Rollback: revert to `ComingSoon` component

## Open Questions

- _(none — v1 scope locked to rule-based wizard)_
