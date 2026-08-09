from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.api.v1.dependencies.auth import get_authenticated_db, get_workspace
from app.domain.models import Workspace
from app.domain.schemas.cloud import (
    ChallengeCreate,
    ChallengeResponse,
    ChallengeUpdate,
)
from app.domain.services.challenge_service import ChallengeService

router = APIRouter(prefix="/api/v1", tags=["challenges"])


@router.get("/challenges", response_model=list[ChallengeResponse])
def list_challenges(
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> list[ChallengeResponse]:
    return ChallengeService(db, workspace.id).list_challenges()


@router.post(
    "/challenges",
    response_model=ChallengeResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_challenge(
    payload: ChallengeCreate,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> ChallengeResponse:
    return ChallengeService(db, workspace.id).create(payload)


@router.patch("/challenges/{external_id}", response_model=ChallengeResponse)
def update_challenge(
    external_id: str,
    payload: ChallengeUpdate,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> ChallengeResponse:
    return ChallengeService(db, workspace.id).update(external_id, payload)


@router.delete("/challenges/{external_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_challenge(
    external_id: str,
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_authenticated_db),
) -> Response:
    ChallengeService(db, workspace.id).delete(external_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
