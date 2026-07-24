from dataclasses import dataclass
from datetime import date, datetime, timezone


@dataclass
class CreditAccountData:
    id: str
    provider: str
    label: str
    balance: float
    consumed: float
    expires_at: date | None
    warning_threshold: int
    critical_threshold: int


@dataclass
class ProjectData:
    id: str
    name: str
    type: str
    providers: list[str]
    monthly_estimate_usd: float


@dataclass
class SecurityCheckData:
    id: str
    provider: str | None
    category: str
    title: str
    passed: bool
    priority: str


def usage_percent(account: CreditAccountData) -> int:
    total = account.balance + account.consumed
    if total == 0:
        return 0
    return round((account.consumed / total) * 100)


def days_until(expires_at: date | None) -> int | None:
    if expires_at is None:
        return None
    today = datetime.now(timezone.utc).date()
    diff = (expires_at - today).days
    return max(0, diff)


def compute_summary(
    accounts: list[CreditAccountData],
    projects: list[ProjectData],
) -> dict[str, float | int]:
    total_credits = sum(a.balance for a in accounts)
    total_consumed = sum(a.consumed for a in accounts)
    monthly_burn = sum(p.monthly_estimate_usd for p in projects)
    daily_burn = monthly_burn / 30 if monthly_burn > 0 else 0
    runway_days = round(total_credits / daily_burn) if daily_burn > 0 else 999

    return {
        "totalCreditsUsd": round(total_credits, 2),
        "totalConsumedUsd": round(total_consumed, 2),
        "monthlyBurnUsd": round(monthly_burn, 2),
        "runwayDays": runway_days,
        "activeProjects": len(projects),
    }


def build_alerts(
    accounts: list[CreditAccountData],
    projects: list[ProjectData],
) -> list[dict]:
    alerts: list[dict] = []
    order = {"critical": 0, "warning": 1, "info": 2}

    for account in accounts:
        pct = usage_percent(account)
        days = days_until(account.expires_at)

        if pct >= account.critical_threshold:
            alerts.append(
                {
                    "id": f"crit-usage-{account.id}",
                    "severity": "critical",
                    "provider": account.provider,
                    "message": f"{account.label}: {pct}% del crédito consumido",
                }
            )
        elif pct >= account.warning_threshold:
            alerts.append(
                {
                    "id": f"warn-usage-{account.id}",
                    "severity": "warning",
                    "provider": account.provider,
                    "message": f"{account.label}: {pct}% del crédito consumido",
                }
            )

        if days is not None and days <= 30:
            alerts.append(
                {
                    "id": f"exp-{account.id}",
                    "severity": "critical" if days <= 7 else "warning",
                    "provider": account.provider,
                    "message": f"{account.label} expira en {days} días",
                }
            )

    has_lab = any(p.type in ("lab", "security") for p in projects)
    if has_lab:
        alerts.append(
            {
                "id": "lab-isolation",
                "severity": "info",
                "message": (
                    "Aisla labs de ciberseguridad en cuentas/proyectos "
                    "separados de producción"
                ),
            }
        )

    alerts.sort(key=lambda a: order[a["severity"]])
    return alerts


def security_score(checks: list[SecurityCheckData]) -> dict:
    passed = sum(1 for c in checks if c.passed)
    total = len(checks)
    score = round((passed / total) * 100) if total > 0 else 0
    priority_order = {"high": 0, "medium": 1, "low": 2}
    pending = sorted(
        [c for c in checks if not c.passed],
        key=lambda c: priority_order.get(c.priority, 99),
    )[:3]

    return {"score": score, "passed": passed, "total": total, "pending": pending}
