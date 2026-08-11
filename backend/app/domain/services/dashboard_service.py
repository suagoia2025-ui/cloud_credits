from uuid import UUID

from sqlalchemy.orm import Session, selectinload

from app.domain.models import (
    CreditAccount,
    CreditProgram,
    Project,
    SecurityCheck,
)
from app.domain.schemas.cloud import (
    CreditAccountResponse,
    CreditProgramResponse,
    DashboardAlertResponse,
    DashboardResponse,
    DashboardSummaryResponse,
    ProjectResponse,
    SecurityCheckResponse,
    SecurityPostureResponse,
    AlertThresholds,
)
from app.domain.services.credits import (
    CreditAccountData,
    ProjectData,
    SecurityCheckData,
    build_alerts,
    compute_summary,
    security_score,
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


def _map_project(project: Project) -> ProjectResponse:
    return ProjectResponse(
        id=project.external_id,
        name=project.name,
        type=project.type,  # type: ignore[arg-type]
        providers=[p.id for p in project.providers],  # type: ignore[arg-type]
        monthlyEstimateUsd=float(project.monthly_estimate_usd),
    )


def _map_security(check: SecurityCheck) -> SecurityCheckResponse:
    provider = check.provider_id if check.provider_id else "global"
    return SecurityCheckResponse(
        id=check.id,
        provider=provider,  # type: ignore[arg-type]
        category=check.category,  # type: ignore[arg-type]
        title=check.title,
        passed=check.passed,
        priority=check.priority,  # type: ignore[arg-type]
    )


class DashboardService:
    def __init__(self, db: Session, workspace_id: UUID) -> None:
        self.db = db
        self.workspace_id = workspace_id

    def get_dashboard(self) -> DashboardResponse:
        accounts = (
            self.db.query(CreditAccount)
            .filter(CreditAccount.workspace_id == self.workspace_id)
            .options(selectinload(CreditAccount.provider))
            .order_by(CreditAccount.external_id)
            .all()
        )
        projects = (
            self.db.query(Project)
            .filter(Project.workspace_id == self.workspace_id)
            .options(selectinload(Project.providers))
            .order_by(Project.external_id)
            .all()
        )
        checks = (
            self.db.query(SecurityCheck)
            .filter(SecurityCheck.workspace_id == self.workspace_id)
            .order_by(SecurityCheck.id)
            .all()
        )

        account_data = [
            CreditAccountData(
                id=a.external_id,
                provider=a.provider_id,
                label=a.label,
                balance=float(a.balance),
                consumed=float(a.consumed),
                expires_at=a.expires_at,
                warning_threshold=a.warning_threshold,
                critical_threshold=a.critical_threshold,
            )
            for a in accounts
        ]
        project_data = [
            ProjectData(
                id=p.external_id,
                name=p.name,
                type=p.type,
                providers=[prov.id for prov in p.providers],
                monthly_estimate_usd=float(p.monthly_estimate_usd),
            )
            for p in projects
        ]
        check_data = [
            SecurityCheckData(
                id=c.id,
                provider=c.provider_id,
                category=c.category,
                title=c.title,
                passed=c.passed,
                priority=c.priority,
            )
            for c in checks
        ]

        summary = compute_summary(account_data, project_data)
        alerts = build_alerts(account_data, project_data)
        security = security_score(check_data)

        return DashboardResponse(
            summary=DashboardSummaryResponse(**summary),  # type: ignore[arg-type]
            creditAccounts=[_map_account(a) for a in accounts],
            projects=[_map_project(p) for p in projects],
            alerts=[DashboardAlertResponse(**a) for a in alerts],
            security=SecurityPostureResponse(
                score=security["score"],
                passed=security["passed"],
                total=security["total"],
                pending=[_map_security_from_data(c) for c in security["pending"]],
            ),
        )

    def list_programs(self, program_type: str | None = None) -> list[CreditProgramResponse]:
        query = self.db.query(CreditProgram).order_by(CreditProgram.id)
        if program_type:
            query = query.filter(CreditProgram.type == program_type)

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


def _map_security_from_data(check: SecurityCheckData) -> SecurityCheckResponse:
    provider = check.provider if check.provider else "global"
    return SecurityCheckResponse(
        id=check.id,
        provider=provider,  # type: ignore[arg-type]
        category=check.category,  # type: ignore[arg-type]
        title=check.title,
        passed=check.passed,
        priority=check.priority,  # type: ignore[arg-type]
    )
