## Context

Fases 1–2.2 entregaron dashboard con CRUD manual, deploy advisor, challenges tracker y prod en Vercel + Railway + Supabase. Los saldos **`balance`** siguen siendo manuales (créditos otorgados); **`consumed`** debería reflejar gasto real del proveedor.

AWS Cost Explorer es el primer adapter porque:
- API madura (`GetCostAndUsage`)
- IAM read-only acotado (`ce:GetCostAndUsage`, `ce:GetDimensionValues`)
- Alineado con el checklist de seguridad existente (categoría `billing`)

Los otros proveedores (**GCP, Vercel, Railway, Supabase**) quedan con contrato de conexión preparado pero adapter stub en v1.

## Goals / Non-Goals

**Goals:**
- Workspace-scoped AWS billing connection (encrypted at rest)
- On-demand sync: AWS spend (30d) → `credit_accounts.consumed` for `provider=aws`
- `last_synced_at` visible en UI
- RLS + integration test cross-user
- Errores claros (credenciales inválidas, sin cuenta AWS, API failure)

**Non-Goals:**
- Scheduled background sync
- GCP / Vercel / Railway / Supabase adapters (v2)
- Storing raw cost line items in PostgreSQL
- OAuth flows for cloud consoles (v1 uses IAM access keys or role ARN + external ID documented)
- Auto-adjusting `balance` from billing (credits vs spend are different concepts)

## Decisions

### 1. Adapter pattern per provider
**Why:** Extensible to 5 providers without rewriting orchestration.
```
BillingSyncService.sync(provider) → BillingAdapter.sync(workspace_id)
```
**v1:** `AwsCostExplorerAdapter` implemented; others return `501 Not Implemented`.

### 2. `billing_connections` table
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `workspace_id` | UUID FK | RLS |
| `provider_id` | FK providers | aws (v1 write); gcp/vercel/railway/supabase reserved |
| `credential_blob` | bytea/text | Fernet-encrypted JSON `{accessKeyId, secretAccessKey}` or `{roleArn, externalId}` |
| `status` | enum | `connected`, `error`, `disconnected` |
| `last_error` | text nullable | last sync/validation error |
| `last_synced_at` | timestamptz nullable | |
| `created_at`, `updated_at` | timestamptz | |

**Why:** Separate from `credit_accounts` — one connection can feed one provider account row.

### 3. Encryption key from env
**Why:** Never store master key in DB.
- `BILLING_ENCRYPTION_KEY` (32-byte base64 Fernet key) in Railway/backend `.env`
- Local dev: generate via script documented in `.env.example`

### 4. Sync semantics
**Flow:**
1. User clicks **Sync billing** on AWS provider card
2. API loads decrypted credentials → Cost Explorer `GetCostAndUsage` (MONTHLY or DAILY, last 30 days, UnblendedCost)
3. Sum → update `credit_accounts.consumed` where `workspace_id` + `provider_id=aws`
4. Set `credit_accounts.last_synced_at` and `billing_connections.last_synced_at`
5. Return `{ consumed, syncedAt, periodStart, periodEnd }`

**Why 30 days:** Matches runway/burn mental model; v2 can add custom range.

### 5. API surface
```yaml
GET  /api/v1/billing/connections        # masked status per provider
PUT  /api/v1/billing/connections/aws    # upsert credentials (body never logged)
POST /api/v1/billing/sync/aws           # trigger sync → 200 + result
DELETE /api/v1/billing/connections/aws    # disconnect
```

### 6. Frontend UX (AWS card only in v1)
- If no connection: **Conectar AWS** inline form (access key + secret — sent once, never displayed again)
- If connected: **Sync billing** button + `Última sync: hace X min`
- Other provider cards: disabled badge “Sync próximamente”

### 7. Migration v23
- `billing_connections` table + RLS
- `credit_accounts.last_synced_at` nullable column
- Register in `run_dev.sh`, `run_prod.sh`, `migrate_remote.sh`

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Storing AWS keys in DB | Fernet encryption + RLS; keys never returned in GET; HTTPS only |
| Cost Explorer latency | 15s timeout; loading state in UI |
| User has no AWS credit account | 404 with message to create account first |
| IAM permissions too broad | Document least-privilege policy in `docs/billing-aws.md` |
| Multi-currency | v1 assumes USD (matches existing accounts) |

## Migration Plan

1. Ship backend + migration v23
2. Operator: `migrate_remote.sh` on Supabase
3. Set `BILLING_ENCRYPTION_KEY` on Railway
4. Redeploy API + Vercel
5. Rollback: disable routes; columns harmless

## Open Questions

- _(none for v1 — AWS access keys only; role-based STS deferred to v2)_
