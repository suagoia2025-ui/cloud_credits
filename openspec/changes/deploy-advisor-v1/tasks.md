## 1. OpenSpec

- [x] 1.1 Validate change with `openspec validate deploy-advisor-v1`
- [x] 1.2 Fast-forward spec: design.md, spec deltas, tasks.md

## 2. Domain layer

- [x] 2.1 Add `lib/deploy/types.ts` — `DeployAdvisorInput`, `LayerRecommendation`, `DeployRecommendation`
- [x] 2.2 Implement `lib/deploy/recommend.ts` — `recommendDeploy(input, context)` with documented rules
- [x] 2.3 Add Vitest devDependency + config (minimal) if not present
- [x] 2.4 Add `lib/deploy/recommend.test.ts` — static site, full-stack, lab warning, no-credits, low runway

## 3. Deploy advisor UI (communication)

- [x] 3.1 Replace `ComingSoon` in `app/deploy/page.tsx` — server fetch dashboard context via `getDashboardDataWithFallback`
- [x] 3.2 `DeployWizard` client component — 3-step state machine (profile → requirements → results)
- [x] 3.3 `DeployStepProfile` — workload type + environment selects
- [x] 3.4 `DeployStepRequirements` — component toggles, traffic tier, security-sensitive checkbox
- [x] 3.5 `DeployResults` + `DeployLayerCard` — per-layer provider, rationale, creditFit badge, warnings
- [x] 3.6 `DeployCreditContext` — runway + balances strip from workspace context
- [x] 3.7 Empty credits hint when user has zero credit accounts (link to dashboard)

## 4. Verify

- [x] 4.1 `npm run test` (or vitest) — recommendation unit tests pass
- [x] 4.2 `npm run lint` && `npm run build` pass
- [x] 4.3 Local: complete wizard as logged-in user → results show all selected layers
- [x] 4.4 Local: lab + security-sensitive → isolation warnings present
- [ ] 4.5 Prod smoke: `/deploy` wizard on Vercel after redeploy

## Acceptance criteria

- [x] `/deploy` shows functional 3-step wizard (not Coming Soon)
- [x] Recommendations cover GCP, AWS, Vercel, Railway, Supabase where applicable
- [x] Credit fit and runway warnings reflect workspace dashboard data
- [x] Lab/security environments surface isolation warnings
- [x] Unit tests cover core recommendation rules
- [x] Unauthenticated access to `/deploy` redirects to `/login`
