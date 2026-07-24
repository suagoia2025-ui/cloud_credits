import { creditPrograms, getDashboardData } from "@/lib/data/mock";
import type { CreditProgram, DashboardData } from "@/types/cloud";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
const TIMEOUT_MS = 3000;

async function fetchJson<T>(path: string): Promise<T | null> {
  if (!API_URL) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      signal: controller.signal,
      next: { revalidate: 60 },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function getDashboardDataWithFallback(): Promise<DashboardData> {
  const fromApi = await fetchJson<DashboardData>("/api/v1/dashboard");
  if (fromApi) return fromApi;
  return getDashboardData();
}

export async function getCreditProgramsWithFallback(): Promise<CreditProgram[]> {
  const fromApi = await fetchJson<CreditProgram[]>("/api/v1/programs");
  if (fromApi) return fromApi;
  return creditPrograms;
}
