## Why

Dashboard KPIs, alertas y el deploy advisor dependen de **`consumed` ingresado manualmente** en cada cuenta de crédito. Eso se desactualiza rápido y subestima el riesgo de facturación en **GCP, AWS, Vercel, Railway y Supabase**.

La fase 3 del roadmap pide **integración con APIs de billing en tiempo real**. Este change entrega el primer slice: **sync on-demand desde AWS Cost Explorer** hacia la cuenta AWS del workspace, con arquitectura extensible a los otros cuatro proveedores.

## What Changes

- Tabla **`billing_connections`** (workspace-scoped, RLS) para credenciales AWS cifradas
- Servicio **`BillingSyncService`** — adapter AWS Cost Explorer (`GetCostAndUsage`, últimos 30 días)
- API autenticada:
  - `GET /api/v1/billing/connections` — estado de conexión por proveedor (sin secretos)
  - `PUT /api/v1/billing/connections/aws` — guardar/actualizar credenciales AWS
  - `POST /api/v1/billing/sync/aws` — sync on-demand → actualiza `consumed` de la cuenta AWS del workspace
- Migración **`migrate_v23.py`**
- UI en dashboard: panel **Conectar AWS** + botón **Sync billing** en tarjeta AWS
- Indicador de última sync (`lastSyncedAt`) en cuenta de crédito AWS
- Tests: aislamiento workspace + mock del adapter AWS

## Capabilities

### New Capabilities

- `billing-sync`: conexiones por proveedor, sync on-demand, semántica de last sync y errores

### Modified Capabilities

- `credit-tracking`: `consumed` puede actualizarse vía billing sync además de PATCH manual
- `backend-api`: rutas `/api/v1/billing/*`
- `postgres-schema`: tablas `billing_connections` + columna `last_synced_at` en `credit_accounts`
- `rls-policies`: RLS en `billing_connections`
- `frontend-api-integration`: client helpers + mutaciones billing
- `dashboard-overview`: controles sync en tarjeta AWS

## Impact

- `backend/requirements.txt` — `boto3` (AWS Cost Explorer)
- `backend/app/domain/models/billing_connection.py`
- `backend/app/domain/services/billing_sync_service.py`
- `backend/app/infrastructure/billing/aws_cost_explorer.py`
- `backend/app/api/v1/routers/billing.py`
- `backend/app/scripts/migrate_v23.py`
- `backend/app/core/config.py` — `BILLING_ENCRYPTION_KEY`
- `components/dashboard/provider-card.tsx` — connect + sync UI (AWS)
- `lib/api/client.ts` — billing helpers
- `types/cloud.ts` — `BillingConnection`, sync result types

## Non-Goals (v1)

- Sync automático programado (cron) — v2
- GCP Billing API, Vercel/Railway/Supabase billing APIs — v2 (UI muestra “próximamente” para esos proveedores)
- Desglose por servicio/proyecto en UI — v2
- Webhooks inbound de billing — v2
- Crear cuentas de crédito automáticamente desde sync — usuario debe tener cuenta AWS registrada
