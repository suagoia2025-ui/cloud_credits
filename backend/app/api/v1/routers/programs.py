from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.domain.models import CreditProgram
from app.domain.schemas.cloud import CreditProgramResponse
from app.infrastructure.database import get_db

router = APIRouter(prefix="/api/v1", tags=["programs"])


@router.get("/programs", response_model=list[CreditProgramResponse])
def list_programs(
    type: str | None = Query(default=None, alias="type"),
    db: Session = Depends(get_db),
) -> list[CreditProgramResponse]:
    query = db.query(CreditProgram).order_by(CreditProgram.id)
    if type:
        query = query.filter(CreditProgram.type == type)

    return [
        CreditProgramResponse(
            id=p.id,
            provider=p.provider_id,  # type: ignore[arg-type]
            name=p.name,
            type=p.type,  # type: ignore[arg-type]
            creditAmount=p.credit_amount,
            eligibility=p.eligibility,
            officialUrl=p.official_url,
        )
        for p in query.all()
    ]
