from datetime import datetime, timezone
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.domain.models import BillingConnection, CreditAccount, Provider
from app.domain.schemas.cloud import (
    AwsCredentialUpsert,
    BillingConnectionStatus,
    BillingSyncResult,
    CloudProvider,
)
from app.infrastructure.billing.aws_cost_explorer import AwsBillingError, fetch_aws_spend_last_30_days
from app.infrastructure.encryption import decrypt_json, encrypt_json

ALL_PROVIDERS: list[CloudProvider] = ["gcp", "aws", "vercel", "railway", "supabase"]
SYNC_IMPLEMENTED: set[CloudProvider] = {"aws"}


class BillingSyncService:
    def __init__(self, db: Session, workspace_id: UUID) -> None:
        self.db = db
        self.workspace_id = workspace_id

    def list_connections(self) -> list[BillingConnectionStatus]:
        rows = (
            self.db.query(BillingConnection)
            .filter(BillingConnection.workspace_id == self.workspace_id)
            .all()
        )
        by_provider = {row.provider_id: row for row in rows}
        result: list[BillingConnectionStatus] = []
        for provider in ALL_PROVIDERS:
            row = by_provider.get(provider)
            if row is None:
                result.append(
                    BillingConnectionStatus(
                        provider=provider,
                        status="disconnected",
                        lastSyncedAt=None,
                        lastError=None,
                        syncAvailable=provider in SYNC_IMPLEMENTED,
                    )
                )
                continue
            result.append(
                BillingConnectionStatus(
                    provider=provider,  # type: ignore[arg-type]
                    status=row.status,  # type: ignore[arg-type]
                    lastSyncedAt=row.last_synced_at.isoformat() if row.last_synced_at else None,
                    lastError=row.last_error,
                    syncAvailable=provider in SYNC_IMPLEMENTED,
                )
            )
        return result

    def upsert_aws(self, payload: AwsCredentialUpsert) -> BillingConnectionStatus:
        self._ensure_provider("aws")
        blob = encrypt_json(
            {"accessKeyId": payload.accessKeyId, "secretAccessKey": payload.secretAccessKey}
        )
        row = (
            self.db.query(BillingConnection)
            .filter_by(workspace_id=self.workspace_id, provider_id="aws")
            .first()
        )
        if row is None:
            row = BillingConnection(
                workspace_id=self.workspace_id,
                provider_id="aws",
                credential_blob=blob,
                status="connected",
                last_error=None,
            )
            self.db.add(row)
        else:
            row.credential_blob = blob
            row.status = "connected"
            row.last_error = None
        self.db.commit()
        self.db.refresh(row)
        return BillingConnectionStatus(
            provider="aws",
            status="connected",
            lastSyncedAt=row.last_synced_at.isoformat() if row.last_synced_at else None,
            lastError=None,
            syncAvailable=True,
        )

    def delete_connection(self, provider: CloudProvider) -> None:
        if provider != "aws":
            raise HTTPException(status_code=501, detail=f"Billing connection for {provider} not implemented")
        row = (
            self.db.query(BillingConnection)
            .filter_by(workspace_id=self.workspace_id, provider_id=provider)
            .first()
        )
        if row is None:
            raise HTTPException(status_code=404, detail="Billing connection not found")
        self.db.delete(row)
        self.db.commit()

    def sync(self, provider: CloudProvider) -> BillingSyncResult:
        if provider not in SYNC_IMPLEMENTED:
            raise HTTPException(status_code=501, detail=f"Billing sync for {provider} not implemented yet")
        if provider == "aws":
            return self._sync_aws()
        raise HTTPException(status_code=501, detail=f"Billing sync for {provider} not implemented yet")

    def _sync_aws(self) -> BillingSyncResult:
        connection = (
            self.db.query(BillingConnection)
            .filter_by(workspace_id=self.workspace_id, provider_id="aws")
            .first()
        )
        if connection is None:
            raise HTTPException(status_code=400, detail="AWS billing connection required")

        account = (
            self.db.query(CreditAccount)
            .filter_by(workspace_id=self.workspace_id, provider_id="aws")
            .first()
        )
        if account is None:
            raise HTTPException(
                status_code=404,
                detail="AWS credit account required — create one on the dashboard first",
            )

        creds = decrypt_json(connection.credential_blob)
        try:
            consumed, period_start, period_end = fetch_aws_spend_last_30_days(
                creds["accessKeyId"],
                creds["secretAccessKey"],
            )
        except AwsBillingError as exc:
            connection.status = "error"
            connection.last_error = str(exc)
            self.db.commit()
            raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc

        now = datetime.now(timezone.utc)
        account.consumed = consumed
        account.last_synced_at = now
        connection.status = "connected"
        connection.last_error = None
        connection.last_synced_at = now
        self.db.commit()

        return BillingSyncResult(
            provider="aws",
            consumed=consumed,
            syncedAt=now.isoformat(),
            periodStart=period_start.isoformat(),
            periodEnd=period_end.isoformat(),
        )

    def _ensure_provider(self, provider_id: str) -> None:
        exists = self.db.query(Provider).filter_by(id=provider_id).first()
        if exists is None:
            raise HTTPException(status_code=422, detail="Invalid provider id")
