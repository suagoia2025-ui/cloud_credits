## 1. OpenSpec

- [x] 1.1 Validate change with `openspec validate billing-sync-v1`
- [x] 1.2 Fast-forward spec: design.md, spec deltas, tasks.md

## 2. Data layer (backend)

- [x] 2.1 Add `BillingConnection` SQLAlchemy model + register in `models/__init__.py`
- [x] 2.2 Add `last_synced_at` to `CreditAccount` model
- [x] 2.3 Add Pydantic schemas: `BillingConnectionResponse`, `AwsCredentialUpsert`, `BillingSyncResult`
- [x] 2.4 Implement Fernet encryption helper (`BILLING_ENCRYPTION_KEY`)
- [x] 2.5 Add `migrate_v23.py` — `billing_connections` table, RLS, `credit_accounts.last_synced_at`
- [x] 2.6 Wire migration in `run_dev.sh`, `run_prod.sh`, `migrate_remote.sh`

## 3. Domain & infrastructure (backend)

- [x] 3.1 Implement `AwsCostExplorerAdapter` (boto3 `GetCostAndUsage`, 30d sum)
- [x] 3.2 Implement `BillingSyncService` — connect, disconnect, sync, list status
- [x] 3.3 Stub adapters for GCP, Vercel, Railway, Supabase → 501

## 4. API layer (backend)

- [x] 4.1 Add `routers/billing.py` — GET/PUT/DELETE connections, POST sync
- [x] 4.2 Register router in `main.py`
- [x] 4.3 Extend `test_workspace_isolation.py` — billing connection + sync isolation
- [x] 4.4 Unit test AWS adapter with mocked boto3 client

## 5. Frontend types & API client (communication)

- [x] 5.1 Add `BillingConnection`, `BillingSyncResult` to `types/cloud.ts`
- [x] 5.2 Add billing helpers to `lib/api/client.ts`

## 6. Dashboard UI (communication)

- [x] 6.1 `ProviderCard` AWS — connect form (access key + secret, one-time submit)
- [x] 6.2 `ProviderCard` AWS — Sync billing button + loading/error states
- [x] 6.3 Show `lastSyncedAt` relative time on AWS card
- [x] 6.4 Other providers — disabled “Sync próximamente” badge

## 7. Docs & env

- [x] 7.1 `docs/billing-aws.md` — IAM least-privilege policy for Cost Explorer
- [x] 7.2 Update `backend/.env.example` with `BILLING_ENCRYPTION_KEY`
- [x] 7.3 Update `README.md` roadmap (mark deploy + challenges shipped; billing in progress)

## 8. Verify

- [x] 8.1 Local Docker: migrate_v23, connect mock AWS, sync updates consumed
- [x] 8.2 Integration tests pass (billing isolation)
- [x] 8.3 `npm run lint` && `npm run build` pass
- [ ] 8.4 Prod: migrate Supabase + set `BILLING_ENCRYPTION_KEY` on Railway + smoke sync

## Acceptance criteria

- [x] AWS billing connect + on-demand sync updates `consumed` on dashboard
- [x] Credentials encrypted at rest; never returned in GET responses
- [x] Workspace isolation on connections and sync (404/empty cross-user)
- [x] GCP, Vercel, Railway, Supabase sync returns 501 in v1
- [x] KPIs and alerts recalculate after successful sync
