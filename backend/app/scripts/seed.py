"""Seed v1 mock data into PostgreSQL with demo workspace."""

from datetime import date

from sqlalchemy.orm import Session

from app.core.config import settings
from app.domain.models import (
    CreditAccount,
    CreditProgram,
    Project,
    Provider,
    SecurityCheck,
    Workspace,
)
from app.domain.models.base import Base
from app.infrastructure.database import SessionLocal, engine
from app.scripts.migrate_v21 import migrate

PROVIDERS = [
    {"id": "gcp", "name": "Google Cloud", "short_name": "GCP", "color": "#4285F4", "icon": "cloud"},
    {"id": "aws", "name": "Amazon Web Services", "short_name": "AWS", "color": "#FF9900", "icon": "server"},
    {"id": "vercel", "name": "Vercel", "short_name": "Vercel", "color": "#000000", "icon": "triangle"},
    {"id": "railway", "name": "Railway", "short_name": "Railway", "color": "#0B0D0E", "icon": "train"},
    {"id": "supabase", "name": "Supabase", "short_name": "Supabase", "color": "#3ECF8E", "icon": "database"},
]

CREDIT_ACCOUNTS = [
    ("gcp-trial", "gcp", "GCP Free Trial", 142, 158, "2026-08-15"),
    ("aws-activate", "aws", "AWS Activate", 820, 180, "2027-01-31"),
    ("vercel-hobby", "vercel", "Vercel Hobby + Event Credits", 50, 0, None),
    ("railway-trial", "railway", "Railway Trial", 3.2, 1.8, "2026-07-01"),
    ("supabase-free", "supabase", "Supabase Free Tier", 0, 0, None),
]

PROJECTS = [
    ("saas-mvp", "SaaS MVP", "production", 12, ["vercel", "supabase", "railway"]),
    ("ml-pipeline", "ML Pipeline", "staging", 45, ["gcp", "aws"]),
    ("sec-lab", "Security Lab", "security", 8, ["aws", "gcp"]),
]

PROGRAMS = [
    ("gcp-trial", "gcp", "Google Cloud Free Trial", "trial", "$300 / 90 días", "Cuenta nueva de GCP", "https://cloud.google.com/free"),
    ("gcp-startup", "gcp", "Google for Startups Cloud Program", "startup", "Hasta $200,000", "Startup elegible con partner", "https://cloud.google.com/startup"),
    ("aws-free", "aws", "AWS Free Tier", "free-tier", "12 meses + always free", "Cuenta AWS nueva", "https://aws.amazon.com/free/"),
    ("aws-activate", "aws", "AWS Activate", "startup", "$1,000 – $100,000", "Startup con aceleradora o VC", "https://aws.amazon.com/activate/"),
    ("aws-educate", "aws", "AWS Educate", "education", "~$100–$200", "Estudiante o docente verificado", "https://aws.amazon.com/education/awseducate/"),
    ("vercel-hobby", "vercel", "Vercel Hobby Plan", "free-tier", "Deploy ilimitado (límites de uso)", "Proyectos personales", "https://vercel.com/docs/plans/hobby"),
    ("vercel-startups", "vercel", "Vercel for Startups", "startup", "Créditos variables", "Startup en programa partner", "https://vercel.com/startups"),
    ("railway-trial", "railway", "Railway Trial", "trial", "$5 / 30 días", "Cuenta nueva", "https://railway.app/pricing"),
    ("railway-referral", "railway", "Railway Referral", "referral", "$5 por referral", "Invitar usuarios con link oficial", "https://railway.app/referral"),
    ("supabase-free", "supabase", "Supabase Free Tier", "free-tier", "2 proyectos gratis", "Cuenta Supabase", "https://supabase.com/pricing"),
]

SECURITY_CHECKS = [
    ("iam-mfa", None, "iam", "MFA habilitado en todas las cuentas cloud", True, "high"),
    ("aws-root", "aws", "iam", "Root account sin access keys", True, "high"),
    ("supabase-rls", "supabase", "data", "RLS activo en todas las tablas user-facing", False, "high"),
    ("secrets-env", None, "secrets", "Secrets solo en variables de entorno", True, "high"),
    ("billing-alerts", "aws", "billing", "Alarmas de billing configuradas (70/90%)", False, "medium"),
    ("lab-isolation", "gcp", "network", "Lab de seguridad en proyecto GCP aislado", False, "high"),
    ("cors-prod", "vercel", "network", "CORS sin wildcard en producción", True, "medium"),
]


def get_or_create_demo_workspace(db: Session) -> Workspace:
    workspace = (
        db.query(Workspace).filter_by(owner_user_id=settings.DEMO_WORKSPACE_OWNER_ID).first()
    )
    if workspace is None:
        workspace = Workspace(
            owner_user_id=settings.DEMO_WORKSPACE_OWNER_ID,
            name="Demo Workspace",
        )
        db.add(workspace)
        db.flush()
    return workspace


def seed(db: Session) -> None:
    workspace = get_or_create_demo_workspace(db)

    for row in PROVIDERS:
        db.merge(Provider(**row))
    db.flush()

    for ext_id, provider_id, label, balance, consumed, expires in CREDIT_ACCOUNTS:
        expires_at = date.fromisoformat(expires) if expires else None
        account = (
            db.query(CreditAccount)
            .filter_by(workspace_id=workspace.id, external_id=ext_id)
            .first()
        )
        if account:
            account.label = label
            account.balance = balance
            account.consumed = consumed
            account.expires_at = expires_at
        else:
            db.add(
                CreditAccount(
                    external_id=ext_id,
                    workspace_id=workspace.id,
                    provider_id=provider_id,
                    label=label,
                    balance=balance,
                    consumed=consumed,
                    expires_at=expires_at,
                )
            )

    provider_map = {p.id: p for p in db.query(Provider).all()}

    for ext_id, name, ptype, monthly, provider_ids in PROJECTS:
        project = (
            db.query(Project)
            .filter_by(workspace_id=workspace.id, external_id=ext_id)
            .first()
        )
        if not project:
            project = Project(
                external_id=ext_id,
                workspace_id=workspace.id,
                name=name,
                type=ptype,
                monthly_estimate_usd=monthly,
            )
            db.add(project)
            db.flush()
        project.name = name
        project.type = ptype
        project.monthly_estimate_usd = monthly
        project.providers = [provider_map[pid] for pid in provider_ids]

    for row in PROGRAMS:
        db.merge(
            CreditProgram(
                id=row[0],
                provider_id=row[1],
                name=row[2],
                type=row[3],
                credit_amount=row[4],
                eligibility=row[5],
                official_url=row[6],
            )
        )

    for row in SECURITY_CHECKS:
        existing = (
            db.query(SecurityCheck)
            .filter_by(workspace_id=workspace.id, id=row[0])
            .first()
        )
        if existing:
            existing.provider_id = row[1]
            existing.category = row[2]
            existing.title = row[3]
            existing.passed = row[4]
            existing.priority = row[5]
        else:
            db.add(
                SecurityCheck(
                    id=row[0],
                    workspace_id=workspace.id,
                    provider_id=row[1],
                    category=row[2],
                    title=row[3],
                    passed=row[4],
                    priority=row[5],
                )
            )

    db.commit()


def main() -> None:
    migrate()
    db = SessionLocal()
    try:
        seed(db)
        print("Seed completed.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
