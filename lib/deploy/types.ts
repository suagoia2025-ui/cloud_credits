import type { CloudProvider, CreditAccount, DashboardSummary, ProjectType } from "@/types/cloud";

export type DeployLayer = "frontend" | "backend" | "database" | "auth";
export type CreditFit = "good" | "low" | "none";
export type WorkloadType = "full-stack" | "static-site" | "api-only" | "workers";
export type TrafficTier = "low" | "medium" | "high";

export interface DeployAdvisorInput {
  workloadType: WorkloadType;
  environment: ProjectType;
  needsFrontend: boolean;
  needsBackend: boolean;
  needsDatabase: boolean;
  needsAuth: boolean;
  trafficTier: TrafficTier;
  securitySensitive: boolean;
}

export interface WorkspaceContext {
  creditAccounts: CreditAccount[];
  summary: DashboardSummary;
}

export interface LayerRecommendation {
  layer: DeployLayer;
  provider: CloudProvider;
  rationale: string;
  creditFit: CreditFit;
  warnings: string[];
}

export interface DeployRecommendation {
  layers: LayerRecommendation[];
  summaryWarnings: string[];
}

export const LAYER_LABELS: Record<DeployLayer, string> = {
  frontend: "Frontend",
  backend: "Backend / API",
  database: "Base de datos",
  auth: "Autenticación",
};
