from typing import Literal

from pydantic import BaseModel, Field

CloudProvider = Literal["gcp", "aws", "vercel", "railway", "supabase"]
ProjectType = Literal["production", "staging", "lab", "security"]
ProgramType = Literal[
    "free-tier", "trial", "startup", "education", "referral", "event"
]
AlertSeverity = Literal["critical", "warning", "info"]
SecurityCategory = Literal["iam", "secrets", "network", "data", "billing"]


class AlertThresholds(BaseModel):
    warning: int
    critical: int


class CreditAccountResponse(BaseModel):
    id: str
    provider: CloudProvider
    label: str
    balance: float
    consumed: float
    currency: Literal["USD"]
    expiresAt: str | None
    alertThresholds: AlertThresholds


class ProjectResponse(BaseModel):
    id: str
    name: str
    type: ProjectType
    providers: list[CloudProvider]
    monthlyEstimateUsd: float


class CreditProgramResponse(BaseModel):
    id: str
    provider: CloudProvider
    name: str
    type: ProgramType
    creditAmount: str
    eligibility: str
    officialUrl: str


class SecurityCheckResponse(BaseModel):
    id: str
    provider: CloudProvider | Literal["global"]
    category: SecurityCategory
    title: str
    passed: bool
    priority: Literal["high", "medium", "low"]


class DashboardAlertResponse(BaseModel):
    id: str
    severity: AlertSeverity
    provider: CloudProvider | None = None
    message: str


class DashboardSummaryResponse(BaseModel):
    totalCreditsUsd: float
    totalConsumedUsd: float
    monthlyBurnUsd: float
    runwayDays: int
    activeProjects: int


class SecurityPostureResponse(BaseModel):
    score: int
    passed: int
    total: int
    pending: list[SecurityCheckResponse]


class DashboardResponse(BaseModel):
    summary: DashboardSummaryResponse
    creditAccounts: list[CreditAccountResponse]
    projects: list[ProjectResponse]
    alerts: list[DashboardAlertResponse]
    security: SecurityPostureResponse


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"
