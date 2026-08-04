from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.v1.dependencies.auth import get_authenticated_db, get_workspace
from app.domain.models import Workspace
from app.domain.schemas.cloud import DashboardResponse
from app.domain.services.dashboard_service import DashboardService

router = APIRouter(prefix="/api/v1", tags=["dashboard"])


@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard(
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> DashboardResponse:
    return DashboardService(db, workspace.id).get_dashboard()
