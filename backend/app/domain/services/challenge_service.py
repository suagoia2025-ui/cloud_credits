from uuid import UUID, uuid4

from fastapi import HTTPException
from sqlalchemy.orm import Session, selectinload

from app.domain.models import Challenge, Provider
from app.domain.schemas.cloud import (
    ChallengeCreate,
    ChallengeResponse,
    ChallengeUpdate,
)


def _map_challenge(challenge: Challenge) -> ChallengeResponse:
    return ChallengeResponse(
        id=challenge.external_id,
        title=challenge.title,
        provider=challenge.provider_id,  # type: ignore[arg-type]
        category=challenge.category,  # type: ignore[arg-type]
        status=challenge.status,  # type: ignore[arg-type]
        deadline=challenge.deadline.isoformat() if challenge.deadline else None,
        officialUrl=challenge.official_url,
        notes=challenge.notes,
        programId=challenge.program_id,
    )


class ChallengeService:
    def __init__(self, db: Session, workspace_id: UUID) -> None:
        self.db = db
        self.workspace_id = workspace_id

    def list_challenges(self) -> list[ChallengeResponse]:
        rows = (
            self.db.query(Challenge)
            .filter(Challenge.workspace_id == self.workspace_id)
            .options(selectinload(Challenge.provider))
            .order_by(Challenge.deadline.nulls_last(), Challenge.title)
            .all()
        )
        return [_map_challenge(c) for c in rows]

    def create(self, payload: ChallengeCreate) -> ChallengeResponse:
        external_id = payload.externalId or f"chal-{uuid4().hex[:8]}"
        self._ensure_provider(payload.provider)

        challenge = Challenge(
            external_id=external_id,
            workspace_id=self.workspace_id,
            provider_id=payload.provider,
            title=payload.title,
            category=payload.category,
            status=payload.status,
            deadline=payload.deadline,
            official_url=payload.officialUrl,
            notes=payload.notes,
            program_id=payload.programId,
        )
        self.db.add(challenge)
        self.db.commit()
        self.db.refresh(challenge)
        return _map_challenge(challenge)

    def update(self, external_id: str, payload: ChallengeUpdate) -> ChallengeResponse:
        challenge = self._get_or_404(external_id)
        data = payload.model_dump(exclude_unset=True)
        if "title" in data:
            challenge.title = data["title"]
        if "provider" in data and data["provider"] is not None:
            self._ensure_provider(data["provider"])
            challenge.provider_id = data["provider"]
        if "category" in data and data["category"] is not None:
            challenge.category = data["category"]
        if "status" in data and data["status"] is not None:
            challenge.status = data["status"]
        if "deadline" in data:
            challenge.deadline = data["deadline"]
        if "officialUrl" in data:
            challenge.official_url = data["officialUrl"]
        if "notes" in data:
            challenge.notes = data["notes"]
        if "programId" in data:
            challenge.program_id = data["programId"]
        self.db.commit()
        self.db.refresh(challenge)
        return _map_challenge(challenge)

    def delete(self, external_id: str) -> None:
        challenge = self._get_or_404(external_id)
        self.db.delete(challenge)
        self.db.commit()

    def _get_or_404(self, external_id: str) -> Challenge:
        challenge = (
            self.db.query(Challenge)
            .filter_by(workspace_id=self.workspace_id, external_id=external_id)
            .first()
        )
        if challenge is None:
            raise HTTPException(status_code=404, detail="Challenge not found")
        return challenge

    def _ensure_provider(self, provider_id: str) -> None:
        exists = self.db.query(Provider).filter_by(id=provider_id).first()
        if exists is None:
            raise HTTPException(status_code=422, detail="Invalid provider id")
