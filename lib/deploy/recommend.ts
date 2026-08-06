import type { CloudProvider, CreditAccount, ProjectType } from "@/types/cloud";
import type {
  CreditFit,
  DeployAdvisorInput,
  DeployLayer,
  DeployRecommendation,
  LayerRecommendation,
  WorkspaceContext,
} from "@/lib/deploy/types";

const ENTERPRISE_PROVIDERS: CloudProvider[] = ["aws", "gcp"];

function balanceForProvider(accounts: CreditAccount[], provider: CloudProvider): number {
  return accounts
    .filter((a) => a.provider === provider)
    .reduce((sum, a) => sum + Math.max(0, a.balance), 0);
}

function creditFitForProvider(accounts: CreditAccount[], provider: CloudProvider): CreditFit {
  const balance = balanceForProvider(accounts, provider);
  if (balance <= 0) return "none";
  if (balance < 100) return "low";
  return "good";
}

function pickByBalance(
  candidates: CloudProvider[],
  accounts: CreditAccount[],
  fallback: CloudProvider
): CloudProvider {
  const ranked = [...candidates].sort(
    (a, b) => balanceForProvider(accounts, b) - balanceForProvider(accounts, a)
  );
  return ranked[0] ?? fallback;
}

function isIsolatedEnv(environment: ProjectType, securitySensitive: boolean): boolean {
  return securitySensitive || environment === "lab" || environment === "security";
}

function noCreditWarning(provider: CloudProvider): string {
  return `No tienes créditos registrados en ${provider.toUpperCase()}. Agrégalos en el dashboard para mejor visibilidad FinOps.`;
}

function buildLayer(
  layer: DeployLayer,
  provider: CloudProvider,
  rationale: string,
  accounts: CreditAccount[],
  extraWarnings: string[] = []
): LayerRecommendation {
  const creditFit = creditFitForProvider(accounts, provider);
  const warnings = [...extraWarnings];
  if (creditFit === "none") warnings.push(noCreditWarning(provider));
  return { layer, provider, rationale, creditFit, warnings };
}

function frontendProvider(
  input: DeployAdvisorInput,
  accounts: CreditAccount[]
): CloudProvider {
  if (input.trafficTier === "high") {
    const enterprise = pickByBalance(
      ENTERPRISE_PROVIDERS.filter((p) => creditFitForProvider(accounts, p) !== "none"),
      accounts,
      "vercel"
    );
    if (creditFitForProvider(accounts, enterprise) !== "none") return enterprise;
  }
  return "vercel";
}

function backendProvider(
  input: DeployAdvisorInput,
  accounts: CreditAccount[],
  isolated: boolean
): CloudProvider {
  if (input.trafficTier === "high" && !isolated) {
    const enterprise = pickByBalance(
      ENTERPRISE_PROVIDERS.filter((p) => creditFitForProvider(accounts, p) !== "none"),
      accounts,
      "railway"
    );
    if (creditFitForProvider(accounts, enterprise) !== "none") return enterprise;
  }
  if (isolated) return "railway";
  return pickByBalance(["railway", "aws", "gcp"], accounts, "railway");
}

function isolationWarnings(provider: CloudProvider, isolated: boolean): string[] {
  if (!isolated) return [];
  if (ENTERPRISE_PROVIDERS.includes(provider)) {
    return [
      "Entorno lab/security: evita consumir créditos de cuentas de producción en AWS/GCP. Usa cuentas o proyectos aislados.",
    ];
  }
  return ["Entorno lab/security: usa cuentas y proyectos separados del tráfico de producción."];
}

function railwayHighTrafficWarning(provider: CloudProvider, trafficTier: string): string[] {
  if (provider === "railway" && trafficTier === "high") {
    return ["Tráfico alto: Railway puede requerir plan de pago. Considera AWS/GCP si tienes créditos disponibles."];
  }
  return [];
}

export function recommendDeploy(
  input: DeployAdvisorInput,
  context: WorkspaceContext
): DeployRecommendation {
  const { creditAccounts, summary } = context;
  const isolated = isIsolatedEnv(input.environment, input.securitySensitive);
  const layers: LayerRecommendation[] = [];
  const summaryWarnings: string[] = [];

  if (summary.runwayDays < 30 && summary.runwayDays < 999) {
    summaryWarnings.push(
      `Runway estimado de ${summary.runwayDays} días: prioriza cargas con bajo burn rate o recarga créditos pronto.`
    );
  }

  if (input.needsFrontend) {
    const provider = frontendProvider(input, creditAccounts);
    const rationale =
      input.workloadType === "static-site"
        ? "Sitios estáticos y JAMstack encajan bien con despliegue edge en Vercel."
        : provider === "vercel"
          ? "Vercel ofrece integración nativa con Next.js y preview deployments."
          : `${provider.toUpperCase()} tiene mejor crédito disponible para frontend con tráfico alto.`;
    layers.push(
      buildLayer("frontend", provider, rationale, creditAccounts, [
        ...isolationWarnings(provider, isolated),
      ])
    );
  }

  if (input.needsBackend) {
    const provider = backendProvider(input, creditAccounts, isolated);
    const rationale =
      input.workloadType === "workers"
        ? "Workers y jobs en background encajan con contenedores de bajo ops en Railway."
        : provider === "railway"
          ? "Railway simplifica APIs containerizadas con deploy desde Git."
          : `${provider.toUpperCase()} escala mejor para APIs con tráfico alto según tus créditos.`;
    layers.push(
      buildLayer("backend", provider, rationale, creditAccounts, [
        ...isolationWarnings(provider, isolated),
        ...railwayHighTrafficWarning(provider, input.trafficTier),
      ])
    );
  }

  if (input.needsDatabase) {
    const provider: CloudProvider = "supabase";
    layers.push(
      buildLayer(
        "database",
        provider,
        "Supabase Postgres incluye RLS, pooling y sinergia con Supabase Auth.",
        creditAccounts,
        isolationWarnings(provider, isolated)
      )
    );
  }

  if (input.needsAuth) {
    const provider: CloudProvider = "supabase";
    layers.push(
      buildLayer(
        "auth",
        provider,
        "Supabase Auth cubre email/OAuth/JWT con integración directa al mismo proyecto.",
        creditAccounts,
        isolationWarnings(provider, isolated)
      )
    );
  }

  if (layers.length === 0) {
    summaryWarnings.push("Selecciona al menos un componente (frontend, backend, DB o auth) para obtener recomendaciones.");
  }

  if (creditAccounts.length === 0) {
    summaryWarnings.push(
      "Sin cuentas de crédito registradas: las recomendaciones son genéricas. Agrega saldos en el dashboard para afinar el fit."
    );
  }

  return { layers, summaryWarnings };
}

export function defaultComponentsForWorkload(workloadType: DeployAdvisorInput["workloadType"]): Pick<
  DeployAdvisorInput,
  "needsFrontend" | "needsBackend" | "needsDatabase" | "needsAuth"
> {
  switch (workloadType) {
    case "static-site":
      return { needsFrontend: true, needsBackend: false, needsDatabase: false, needsAuth: false };
    case "api-only":
      return { needsFrontend: false, needsBackend: true, needsDatabase: true, needsAuth: false };
    case "workers":
      return { needsFrontend: false, needsBackend: true, needsDatabase: true, needsAuth: false };
    case "full-stack":
    default:
      return { needsFrontend: true, needsBackend: true, needsDatabase: true, needsAuth: true };
  }
}
