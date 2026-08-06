import { describe, expect, it } from "vitest";
import { defaultComponentsForWorkload, recommendDeploy } from "@/lib/deploy/recommend";
import type { DeployAdvisorInput, WorkspaceContext } from "@/lib/deploy/types";
import type { CreditAccount, DashboardSummary } from "@/types/cloud";

const baseSummary: DashboardSummary = {
  totalCreditsUsd: 5000,
  totalConsumedUsd: 500,
  monthlyBurnUsd: 200,
  runwayDays: 90,
  activeProjects: 2,
};

function account(provider: CreditAccount["provider"], balance: number): CreditAccount {
  return {
    id: `acc-${provider}`,
    provider,
    label: `${provider} credits`,
    balance,
    consumed: 0,
    currency: "USD",
    expiresAt: null,
    alertThresholds: { warning: 70, critical: 90 },
  };
}

function ctx(accounts: CreditAccount[], summary = baseSummary): WorkspaceContext {
  return { creditAccounts: accounts, summary };
}

function input(partial: Partial<DeployAdvisorInput>): DeployAdvisorInput {
  return {
    workloadType: "full-stack",
    environment: "production",
    needsFrontend: true,
    needsBackend: true,
    needsDatabase: true,
    needsAuth: true,
    trafficTier: "low",
    securitySensitive: false,
    ...partial,
  };
}

describe("recommendDeploy", () => {
  it("recommends Vercel for static site frontend only", () => {
    const result = recommendDeploy(
      input({
        workloadType: "static-site",
        needsFrontend: true,
        needsBackend: false,
        needsDatabase: false,
        needsAuth: false,
      }),
      ctx([account("vercel", 500)])
    );
    expect(result.layers).toHaveLength(1);
    expect(result.layers[0]?.layer).toBe("frontend");
    expect(result.layers[0]?.provider).toBe("vercel");
  });

  it("recommends full-stack layers including Supabase DB and auth", () => {
    const result = recommendDeploy(
      input({}),
      ctx([account("vercel", 300), account("railway", 200), account("supabase", 100)])
    );
    const layers = result.layers.map((l) => l.layer);
    expect(layers).toEqual(["frontend", "backend", "database", "auth"]);
    expect(result.layers.find((l) => l.layer === "database")?.provider).toBe("supabase");
    expect(result.layers.find((l) => l.layer === "auth")?.provider).toBe("supabase");
  });

  it("warns on lab environment with isolation message", () => {
    const result = recommendDeploy(
      input({ environment: "lab", securitySensitive: true }),
      ctx([account("aws", 5000), account("railway", 100)])
    );
    const backend = result.layers.find((l) => l.layer === "backend");
    expect(backend?.provider).toBe("railway");
    expect(backend?.warnings.some((w) => w.includes("lab/security"))).toBe(true);
  });

  it("marks creditFit none when provider has no registered credits", () => {
    const result = recommendDeploy(
      input({
        workloadType: "static-site",
        needsFrontend: true,
        needsBackend: false,
        needsDatabase: false,
        needsAuth: false,
      }),
      ctx([])
    );
    expect(result.layers[0]?.creditFit).toBe("none");
    expect(result.layers[0]?.warnings.some((w) => w.includes("VERCEL"))).toBe(true);
    expect(result.summaryWarnings.some((w) => w.includes("Sin cuentas"))).toBe(true);
  });

  it("adds low runway summary warning", () => {
    const result = recommendDeploy(
      input({}),
      ctx([account("vercel", 50)], { ...baseSummary, runwayDays: 14 })
    );
    expect(result.summaryWarnings.some((w) => w.includes("Runway"))).toBe(true);
  });

  it("prefers AWS for high-traffic backend when credits exist", () => {
    const result = recommendDeploy(
      input({ trafficTier: "high" }),
      ctx([account("aws", 8000), account("railway", 50)])
    );
    const backend = result.layers.find((l) => l.layer === "backend");
    expect(backend?.provider).toBe("aws");
  });
});

describe("defaultComponentsForWorkload", () => {
  it("static site enables frontend only", () => {
    expect(defaultComponentsForWorkload("static-site")).toEqual({
      needsFrontend: true,
      needsBackend: false,
      needsDatabase: false,
      needsAuth: false,
    });
  });
});
