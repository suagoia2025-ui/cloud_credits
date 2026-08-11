from datetime import date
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
    lastSyncedAt: str | None = None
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


class CreditAccountCreate(BaseModel):
    externalId: str | None = None
    provider: CloudProvider
    label: str
    balance: float = Field(ge=0)
    consumed: float = Field(ge=0, default=0)
    expiresAt: date | None = None
    alertThresholds: AlertThresholds = AlertThresholds(warning=70, critical=90)


class CreditAccountUpdate(BaseModel):
    label: str | None = None
    balance: float | None = Field(default=None, ge=0)
    consumed: float | None = Field(default=None, ge=0)
    expiresAt: date | None = None
    alertThresholds: AlertThresholds | None = None


class ProjectCreate(BaseModel):
    externalId: str | None = None
    name: str
    type: ProjectType
    providers: list[CloudProvider]
    monthlyEstimateUsd: float = Field(ge=0)


class ProjectUpdate(BaseModel):
    name: str | None = None
    type: ProjectType | None = None
    providers: list[CloudProvider] | None = None
    monthlyEstimateUsd: float | None = Field(default=None, ge=0)


class SecurityCheckPatch(BaseModel):
    passed: bool


ChallengeCategory = Literal[
    "hackathon", "education", "startup", "event", "referral", "other"
]
ChallengeStatus = Literal[
    "interested", "applied", "in_progress", "completed", "expired", "skipped"
]


class ChallengeResponse(BaseModel):
    id: str
    title: str
    provider: CloudProvider
    category: ChallengeCategory
    status: ChallengeStatus
    deadline: str | None
    officialUrl: str | None
    notes: str | None
    programId: str | None


class ChallengeCreate(BaseModel):
    externalId: str | None = None
    title: str
    provider: CloudProvider
    category: ChallengeCategory
    status: ChallengeStatus = "interested"
    deadline: date | None = None
    officialUrl: str | None = None
    notes: str | None = None
    programId: str | None = None


class ChallengeUpdate(BaseModel):
    title: str | None = None
    provider: CloudProvider | None = None
    category: ChallengeCategory | None = None
    status: ChallengeStatus | None = None
    deadline: date | None = None
    officialUrl: str | None = None
    notes: str | None = None
    programId: str | None = None


BillingConnectionState = Literal["connected", "error", "disconnected"]


class BillingConnectionStatus(BaseModel):
    provider: CloudProvider
    status: BillingConnectionState
    lastSyncedAt: str | None
    lastError: str | None
    syncAvailable: bool


class AwsCredentialUpsert(BaseModel):
    accessKeyId: str
    secretAccessKey: str


class BillingSyncResult(BaseModel):
    provider: CloudProvider
    consumed: float
    syncedAt: str
    periodStart: str
    periodEnd: str
