from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.v1.dependencies.auth import get_authenticated_db, get_workspace
from app.domain.models import Workspace
from app.domain.schemas.cloud import (
    AwsCredentialUpsert,
    BillingConnectionStatus,
    BillingSyncResult,
    CloudProvider,
)
from app.domain.services.billing_sync_service import BillingSyncService

router = APIRouter(prefix="/api/v1/billing", tags=["billing"])


@router.get("/connections", response_model=list[BillingConnectionStatus])
def list_billing_connections(
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> list[BillingConnectionStatus]:
    return BillingSyncService(db, workspace.id).list_connections()


@router.put("/connections/aws", response_model=BillingConnectionStatus)
def upsert_aws_billing_connection(
    payload: AwsCredentialUpsert,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> BillingConnectionStatus:
    return BillingSyncService(db, workspace.id).upsert_aws(payload)


@router.delete("/connections/{provider}", status_code=status.HTTP_204_NO_CONTENT)
def delete_billing_connection(
    provider: CloudProvider,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> Response:
    BillingSyncService(db, workspace.id).delete_connection(provider)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/sync/{provider}", response_model=BillingSyncResult)
def sync_billing(
    provider: CloudProvider,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> BillingSyncResult:
    return BillingSyncService(db, workspace.id).sync(provider)
