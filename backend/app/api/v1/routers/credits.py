from uuid import UUID

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.api.v1.dependencies.auth import get_authenticated_db, get_workspace
from app.domain.models import Workspace
from app.domain.schemas.cloud import (
    CreditAccountCreate,
    CreditAccountResponse,
    CreditAccountUpdate,
    ProjectCreate,
    ProjectResponse,
    ProjectUpdate,
    SecurityCheckPatch,
    SecurityCheckResponse,
)
from app.domain.services.credit_service import (
    CreditAccountService,
    ProjectService,
    SecurityCheckService,
)

router = APIRouter(prefix="/api/v1", tags=["write"])


@router.post(
    "/credit-accounts",
    response_model=CreditAccountResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_credit_account(
    payload: CreditAccountCreate,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> CreditAccountResponse:
    return CreditAccountService(db, workspace.id).create(payload)


@router.patch("/credit-accounts/{external_id}", response_model=CreditAccountResponse)
def update_credit_account(
    external_id: str,
    payload: CreditAccountUpdate,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> CreditAccountResponse:
    return CreditAccountService(db, workspace.id).update(external_id, payload)


@router.delete("/credit-accounts/{external_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_credit_account(
    external_id: str,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> Response:
    CreditAccountService(db, workspace.id).delete(external_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/projects", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreate,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> ProjectResponse:
    return ProjectService(db, workspace.id).create(payload)


@router.patch("/projects/{external_id}", response_model=ProjectResponse)
def update_project(
    external_id: str,
    payload: ProjectUpdate,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> ProjectResponse:
    return ProjectService(db, workspace.id).update(external_id, payload)


@router.delete("/projects/{external_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    external_id: str,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> Response:
    ProjectService(db, workspace.id).delete(external_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/security-checks/{check_id}", response_model=SecurityCheckResponse)
def patch_security_check(
    check_id: str,
    payload: SecurityCheckPatch,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> SecurityCheckResponse:
    return SecurityCheckService(db, workspace.id).patch(check_id, payload)
