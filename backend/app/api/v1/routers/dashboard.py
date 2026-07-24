from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.domain.schemas.cloud import CreditProgramResponse, DashboardResponse
from app.domain.services.dashboard_service import DashboardService
from app.infrastructure.database import get_db

router = APIRouter(prefix="/api/v1", tags=["dashboard"])


@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard(db: Session = Depends(get_db)) -> DashboardResponse:
    return DashboardService(db).get_dashboard()


@router.get("/programs", response_model=list[CreditProgramResponse])
def list_programs(
    type: str | None = Query(default=None, alias="type"),
    db: Session = Depends(get_db),
) -> list[CreditProgramResponse]:
    return DashboardService(db).list_programs(program_type=type)
