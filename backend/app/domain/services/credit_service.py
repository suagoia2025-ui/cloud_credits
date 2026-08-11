from uuid import UUID, uuid4

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, selectinload

from app.domain.models import CreditAccount, Project, Provider, SecurityCheck
from app.domain.schemas.cloud import (
    CreditAccountCreate,
    CreditAccountResponse,
    CreditAccountUpdate,
    ProjectCreate,
    ProjectResponse,
    ProjectUpdate,
    SecurityCheckPatch,
    SecurityCheckResponse,
    AlertThresholds,
)


def _map_account(account: CreditAccount) -> CreditAccountResponse:
    return CreditAccountResponse(
        id=account.external_id,
        provider=account.provider_id,  # type: ignore[arg-type]
        label=account.label,
        balance=float(account.balance),
        consumed=float(account.consumed),
        currency="USD",
        expiresAt=account.expires_at.isoformat() if account.expires_at else None,
        lastSyncedAt=account.last_synced_at.isoformat() if account.last_synced_at else None,
        alertThresholds=AlertThresholds(
            warning=account.warning_threshold,
            critical=account.critical_threshold,
        ),
    )


class CreditAccountService:
    def __init__(self, db: Session, workspace_id: UUID) -> None:
        self.db = db
        self.workspace_id = workspace_id

    def list_accounts(self) -> list[CreditAccount]:
        return (
            self.db.query(CreditAccount)
            .filter(CreditAccount.workspace_id == self.workspace_id)
            .options(selectinload(CreditAccount.provider))
            .order_by(CreditAccount.external_id)
            .all()
        )

    def create(self, payload: CreditAccountCreate) -> CreditAccountResponse:
        external_id = payload.externalId or f"acct-{uuid4().hex[:8]}"
        existing = (
            self.db.query(CreditAccount)
            .filter_by(workspace_id=self.workspace_id, external_id=external_id)
            .first()
        )
        if existing:
            raise HTTPException(status_code=409, detail="Account external_id already exists")

        account = CreditAccount(
            external_id=external_id,
            workspace_id=self.workspace_id,
            provider_id=payload.provider,
            label=payload.label,
            balance=payload.balance,
            consumed=payload.consumed,
            expires_at=payload.expiresAt,
            warning_threshold=payload.alertThresholds.warning,
            critical_threshold=payload.alertThresholds.critical,
        )
        self.db.add(account)
        self.db.commit()
        self.db.refresh(account)
        return _map_account(account)

    def update(self, external_id: str, payload: CreditAccountUpdate) -> CreditAccountResponse:
        account = self._get_or_404(external_id)
        data = payload.model_dump(exclude_unset=True)
        if "label" in data:
            account.label = data["label"]
        if "balance" in data:
            account.balance = data["balance"]
        if "consumed" in data:
            account.consumed = data["consumed"]
        if "expiresAt" in data:
            account.expires_at = data["expiresAt"]
        if "alertThresholds" in data and data["alertThresholds"]:
            account.warning_threshold = data["alertThresholds"].warning
            account.critical_threshold = data["alertThresholds"].critical
        self.db.commit()
        self.db.refresh(account)
        return _map_account(account)

    def delete(self, external_id: str) -> None:
        account = self._get_or_404(external_id)
        self.db.delete(account)
        self.db.commit()

    def _get_or_404(self, external_id: str) -> CreditAccount:
        account = (
            self.db.query(CreditAccount)
            .filter_by(workspace_id=self.workspace_id, external_id=external_id)
            .first()
        )
        if account is None:
            raise HTTPException(status_code=404, detail="Credit account not found")
        return account


class ProjectService:
    def __init__(self, db: Session, workspace_id: UUID) -> None:
        self.db = db
        self.workspace_id = workspace_id

    def create(self, payload: ProjectCreate) -> ProjectResponse:
        external_id = payload.externalId or f"proj-{uuid4().hex[:8]}"
        provider_map = {
            p.id: p for p in self.db.query(Provider).filter(Provider.id.in_(payload.providers)).all()
        }
        if len(provider_map) != len(payload.providers):
            raise HTTPException(status_code=422, detail="Invalid provider id")

        project = Project(
            external_id=external_id,
            workspace_id=self.workspace_id,
            name=payload.name,
            type=payload.type,
            monthly_estimate_usd=payload.monthlyEstimateUsd,
            providers=[provider_map[pid] for pid in payload.providers],
        )
        self.db.add(project)
        self.db.commit()
        self.db.refresh(project)
        return self._map(project)

    def update(self, external_id: str, payload: ProjectUpdate) -> ProjectResponse:
        project = self._get_or_404(external_id)
        data = payload.model_dump(exclude_unset=True)
        if "name" in data:
            project.name = data["name"]
        if "type" in data:
            project.type = data["type"]
        if "monthlyEstimateUsd" in data:
            project.monthly_estimate_usd = data["monthlyEstimateUsd"]
        if "providers" in data and data["providers"] is not None:
            provider_map = {
                p.id: p
                for p in self.db.query(Provider)
                .filter(Provider.id.in_(data["providers"]))
                .all()
            }
            project.providers = [provider_map[pid] for pid in data["providers"]]
        self.db.commit()
        self.db.refresh(project)
        return self._map(project)

    def delete(self, external_id: str) -> None:
        project = self._get_or_404(external_id)
        self.db.delete(project)
        self.db.commit()

    def _get_or_404(self, external_id: str) -> Project:
        project = (
            self.db.query(Project)
            .filter_by(workspace_id=self.workspace_id, external_id=external_id)
            .first()
        )
        if project is None:
            raise HTTPException(status_code=404, detail="Project not found")
        return project

    def _map(self, project: Project) -> ProjectResponse:
        return ProjectResponse(
            id=project.external_id,
            name=project.name,
            type=project.type,  # type: ignore[arg-type]
            providers=[p.id for p in project.providers],
            monthlyEstimateUsd=float(project.monthly_estimate_usd),
        )


class SecurityCheckService:
    def __init__(self, db: Session, workspace_id: UUID) -> None:
        self.db = db
        self.workspace_id = workspace_id

    def patch(self, check_id: str, payload: SecurityCheckPatch) -> SecurityCheckResponse:
        check = (
            self.db.query(SecurityCheck)
            .filter_by(workspace_id=self.workspace_id, id=check_id)
            .first()
        )
        if check is None:
            raise HTTPException(status_code=404, detail="Security check not found")
        check.passed = payload.passed
        self.db.commit()
        self.db.refresh(check)
        provider = check.provider_id if check.provider_id else "global"
        return SecurityCheckResponse(
            id=check.id,
            provider=provider,  # type: ignore[arg-type]
            category=check.category,  # type: ignore[arg-type]
            title=check.title,
            passed=check.passed,
            priority=check.priority,  # type: ignore[arg-type]
        )
