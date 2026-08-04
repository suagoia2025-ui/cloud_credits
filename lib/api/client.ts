import type { CreditAccount, CreditProgram, DashboardData, Project } from "@/types/cloud";
import { creditPrograms, getDashboardData, getEmptyDashboardData } from "@/lib/data/mock";

function normalizeApiUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.replace(/\/$/, "");
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

const API_URL = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL);
const TIMEOUT_MS = 5000;

type FetchOptions = {
  accessToken?: string;
  method?: string;
  body?: unknown;
};

async function fetchJson<T>(path: string, options: FetchOptions = {}): Promise<T | null> {
  if (!API_URL) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
      next: { revalidate: options.method && options.method !== "GET" ? 0 : 60 },
    });
    if (!response.ok) return null;
    if (response.status === 204) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function getDashboardDataWithFallback(
  accessToken?: string
): Promise<DashboardData> {
  const fromApi = await fetchJson<DashboardData>("/api/v1/dashboard", { accessToken });
  if (fromApi) return fromApi;
  // Logged-in users must never see v1 mock data (misleading fake balances).
  if (accessToken) return getEmptyDashboardData();
  return getDashboardData();
}

export async function getCreditProgramsWithFallback(): Promise<CreditProgram[]> {
  const fromApi = await fetchJson<CreditProgram[]>("/api/v1/programs");
  if (fromApi) return fromApi;
  return creditPrograms;
}

export async function createCreditAccount(
  payload: Omit<CreditAccount, "id" | "currency"> & { externalId?: string },
  accessToken?: string
): Promise<CreditAccount | null> {
  return fetchJson<CreditAccount>("/api/v1/credit-accounts", {
    accessToken,
    method: "POST",
    body: {
      externalId: payload.externalId,
      provider: payload.provider,
      label: payload.label,
      balance: payload.balance,
      consumed: payload.consumed,
      expiresAt: payload.expiresAt,
      alertThresholds: payload.alertThresholds,
    },
  });
}

export async function createProject(
  payload: {
    name: string;
    type: string;
    providers: string[];
    monthlyEstimateUsd: number;
    externalId?: string;
  },
  accessToken?: string
): Promise<Project | null> {
  return fetchJson<Project>("/api/v1/projects", {
    accessToken,
    method: "POST",
    body: payload,
  });
}

export async function patchSecurityCheck(
  checkId: string,
  passed: boolean,
  accessToken?: string
): Promise<boolean> {
  const result = await fetchJson<{ passed: boolean }>(
    `/api/v1/security-checks/${checkId}`,
    { accessToken, method: "PATCH", body: { passed } }
  );
  return result !== null;
}
