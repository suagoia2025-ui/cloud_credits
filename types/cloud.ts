export type CloudProvider = "gcp" | "aws" | "vercel" | "railway" | "supabase";

export type ProjectType = "production" | "staging" | "lab" | "security";

export type ChallengeCategory =
  | "hackathon"
  | "education"
  | "startup"
  | "event"
  | "referral"
  | "other";

export type ChallengeStatus =
  | "interested"
  | "applied"
  | "in_progress"
  | "completed"
  | "expired"
  | "skipped";

export type ProgramType =
  | "free-tier"
  | "trial"
  | "startup"
  | "education"
  | "referral"
  | "event";

export type AlertSeverity = "critical" | "warning" | "info";

export type SecurityCategory =
  | "iam"
  | "secrets"
  | "network"
  | "data"
  | "billing";

export interface ProviderMeta {
  id: CloudProvider;
  name: string;
  shortName: string;
  color: string;
  icon: string;
}

export interface CreditAccount {
  id: string;
  provider: CloudProvider;
  label: string;
  balance: number;
  consumed: number;
  currency: "USD";
  expiresAt: string | null;
  lastSyncedAt?: string | null;
  alertThresholds: { warning: number; critical: number };
}

export type BillingConnectionState = "connected" | "error" | "disconnected";

export interface BillingConnectionStatus {
  provider: CloudProvider;
  status: BillingConnectionState;
  lastSyncedAt: string | null;
  lastError: string | null;
  syncAvailable: boolean;
}

export interface BillingSyncResult {
  provider: CloudProvider;
  consumed: number;
  syncedAt: string;
  periodStart: string;
  periodEnd: string;
}

export interface Project {
  id: string;
  name: string;
  type: ProjectType;
  providers: CloudProvider[];
  monthlyEstimateUsd: number;
}

export interface Challenge {
  id: string;
  title: string;
  provider: CloudProvider;
  category: ChallengeCategory;
  status: ChallengeStatus;
  deadline: string | null;
  officialUrl: string | null;
  notes: string | null;
  programId: string | null;
}

export interface CreditProgram {
  id: string;
  provider: CloudProvider;
  name: string;
  type: ProgramType;
  creditAmount: string;
  eligibility: string;
  officialUrl: string;
}

export interface SecurityCheck {
  id: string;
  provider: CloudProvider | "global";
  category: SecurityCategory;
  title: string;
  passed: boolean;
  priority: "high" | "medium" | "low";
}

export interface DashboardAlert {
  id: string;
  severity: AlertSeverity;
  provider?: CloudProvider;
  message: string;
}

export interface DashboardSummary {
  totalCreditsUsd: number;
  totalConsumedUsd: number;
  monthlyBurnUsd: number;
  runwayDays: number;
  activeProjects: number;
}

export interface SecurityPosture {
  score: number;
  passed: number;
  total: number;
  pending: SecurityCheck[];
}

export interface DashboardData {
  summary: DashboardSummary;
  creditAccounts: CreditAccount[];
  projects: Project[];
  alerts: DashboardAlert[];
  security: SecurityPosture;
  securityChecks?: SecurityCheck[];
}
