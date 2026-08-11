import type {
  BillingConnectionStatus,
  BillingSyncResult,
  Challenge,
  CreditAccount,
  CreditProgram,
  DashboardData,
  Project,
} from "@/types/cloud";
import { creditPrograms, getDashboardData, getEmptyDashboardData } from "@/lib/data/mock";

function normalizeApiUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.replace(/\/$/, "");
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

const API_URL = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL);
const TIMEOUT_MS = 5000;
const BILLING_SYNC_TIMEOUT_MS = 60_000;

type FetchOptions = {
  accessToken?: string;
  method?: string;
  body?: unknown;
  timeoutMs?: number;
};

export type ApiError = {
  status?: number;
  message: string;
};

export const AUTH_TOKEN_ERROR_MESSAGE =
  "Token inválido (401). Configura SUPABASE_URL en backend/.env (local) o Railway (prod) para JWT Signing Keys.";

const JWT_ERROR_HINTS = [
  "missing bearer token",
  "invalid or expired token",
  "invalid token payload",
];

export function resolveApiErrorMessage(apiError: ApiError | undefined, fallback: string): string {
  if (!apiError) return fallback;
  if (apiError.status === 401) {
    const detail = apiError.message.toLowerCase();
    if (JWT_ERROR_HINTS.some((hint) => detail.includes(hint)) || detail === "unauthorized") {
      return AUTH_TOKEN_ERROR_MESSAGE;
    }
  }
  return apiError.message || fallback;
}

async function fetchJson<T>(
  path: string,
  options: FetchOptions = {}
): Promise<{ data: T | null; error?: ApiError }> {
  if (!API_URL) {
    return {
      data: null,
      error: { message: "NEXT_PUBLIC_API_URL no está configurada en el build." },
    };
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? TIMEOUT_MS;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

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
      cache: options.method && options.method !== "GET" ? "no-store" : "default",
    });

    if (!response.ok) {
      let message = response.statusText;
      try {
        const body = (await response.json()) as { detail?: string | { msg?: string }[] };
        if (typeof body.detail === "string") message = body.detail;
      } catch {
        // ignore non-json errors
      }
      return { data: null, error: { status: response.status, message } };
    }

    if (response.status === 204) return { data: null };
    return { data: (await response.json()) as T };
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === "AbortError";
    return {
      data: null,
      error: {
        message: aborted
          ? "La API tardó demasiado (timeout). Cost Explorer puede tardar ~1 min — intenta de nuevo."
          : "No se pudo conectar con la API (red o CORS).",
      },
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function getDashboardDataWithFallback(
  accessToken?: string
): Promise<DashboardData> {
  const { data: fromApi } = await fetchJson<DashboardData>("/api/v1/dashboard", { accessToken });
  if (fromApi) return fromApi;
  if (accessToken) return getEmptyDashboardData();
  return getDashboardData();
}

export async function getCreditProgramsWithFallback(): Promise<CreditProgram[]> {
  const { data: fromApi } = await fetchJson<CreditProgram[]>("/api/v1/programs");
  if (fromApi) return fromApi;
  return creditPrograms;
}

export async function createCreditAccount(
  payload: Omit<CreditAccount, "id" | "currency"> & { externalId?: string },
  accessToken?: string
): Promise<{ data: CreditAccount | null; error?: ApiError }> {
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
): Promise<{ data: Project | null; error?: ApiError }> {
  return fetchJson<Project>("/api/v1/projects", {
    accessToken,
    method: "POST",
    body: payload,
  });
}

export async function updateCreditAccount(
  id: string,
  partial: Partial<
    Pick<CreditAccount, "label" | "balance" | "consumed" | "expiresAt" | "alertThresholds">
  >,
  accessToken?: string
): Promise<{ data: CreditAccount | null; error?: ApiError }> {
  return fetchJson<CreditAccount>(`/api/v1/credit-accounts/${id}`, {
    accessToken,
    method: "PATCH",
    body: partial,
  });
}

export async function deleteCreditAccount(
  id: string,
  accessToken?: string
): Promise<{ ok: boolean; error?: ApiError }> {
  const { error } = await fetchJson<null>(`/api/v1/credit-accounts/${id}`, {
    accessToken,
    method: "DELETE",
  });
  if (error) return { ok: false, error };
  return { ok: true };
}

export async function updateProject(
  id: string,
  partial: Partial<Pick<Project, "name" | "type" | "providers" | "monthlyEstimateUsd">>,
  accessToken?: string
): Promise<{ data: Project | null; error?: ApiError }> {
  return fetchJson<Project>(`/api/v1/projects/${id}`, {
    accessToken,
    method: "PATCH",
    body: partial,
  });
}

export async function deleteProject(
  id: string,
  accessToken?: string
): Promise<{ ok: boolean; error?: ApiError }> {
  const { error } = await fetchJson<null>(`/api/v1/projects/${id}`, {
    accessToken,
    method: "DELETE",
  });
  if (error) return { ok: false, error };
  return { ok: true };
}

export async function getBillingConnections(
  accessToken?: string
): Promise<{ data: BillingConnectionStatus[] | null; error?: ApiError }> {
  return fetchJson<BillingConnectionStatus[]>("/api/v1/billing/connections", { accessToken });
}

export async function upsertAwsBillingConnection(
  accessKeyId: string,
  secretAccessKey: string,
  accessToken?: string
): Promise<{ data: BillingConnectionStatus | null; error?: ApiError }> {
  return fetchJson<BillingConnectionStatus>("/api/v1/billing/connections/aws", {
    accessToken,
    method: "PUT",
    body: { accessKeyId, secretAccessKey },
  });
}

export async function deleteBillingConnection(
  provider: string,
  accessToken?: string
): Promise<{ ok: boolean; error?: ApiError }> {
  const { error } = await fetchJson<null>(`/api/v1/billing/connections/${provider}`, {
    accessToken,
    method: "DELETE",
  });
  if (error) return { ok: false, error };
  return { ok: true };
}

export async function syncBilling(
  provider: string,
  accessToken?: string
): Promise<{ data: BillingSyncResult | null; error?: ApiError }> {
  return fetchJson<BillingSyncResult>(`/api/v1/billing/sync/${provider}`, {
    accessToken,
    method: "POST",
    timeoutMs: BILLING_SYNC_TIMEOUT_MS,
  });
}

export async function getChallenges(
  accessToken?: string
): Promise<{ data: Challenge[] | null; error?: ApiError }> {
  return fetchJson<Challenge[]>("/api/v1/challenges", { accessToken });
}

export async function createChallenge(
  payload: Omit<Challenge, "id"> & { externalId?: string },
  accessToken?: string
): Promise<{ data: Challenge | null; error?: ApiError }> {
  return fetchJson<Challenge>("/api/v1/challenges", {
    accessToken,
    method: "POST",
    body: {
      externalId: payload.externalId,
      title: payload.title,
      provider: payload.provider,
      category: payload.category,
      status: payload.status,
      deadline: payload.deadline,
      officialUrl: payload.officialUrl,
      notes: payload.notes,
      programId: payload.programId,
    },
  });
}

export async function updateChallenge(
  id: string,
  partial: Partial<Omit<Challenge, "id">>,
  accessToken?: string
): Promise<{ data: Challenge | null; error?: ApiError }> {
  return fetchJson<Challenge>(`/api/v1/challenges/${id}`, {
    accessToken,
    method: "PATCH",
    body: partial,
  });
}

export async function deleteChallenge(
  id: string,
  accessToken?: string
): Promise<{ ok: boolean; error?: ApiError }> {
  const { error } = await fetchJson<null>(`/api/v1/challenges/${id}`, {
    accessToken,
    method: "DELETE",
  });
  if (error) return { ok: false, error };
  return { ok: true };
}

export async function patchSecurityCheck(
  checkId: string,
  passed: boolean,
  accessToken?: string
): Promise<boolean> {
  const { data: result } = await fetchJson<{ passed: boolean }>(
    `/api/v1/security-checks/${checkId}`,
    { accessToken, method: "PATCH", body: { passed } }
  );
  return result !== null;
}
