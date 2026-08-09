"use client";

import { useMemo, useState } from "react";
import { ChallengeCard } from "@/components/challenges/challenge-card";
import {
  ChallengeForm,
  type ChallengePrefill,
} from "@/components/challenges/challenge-form";
import { cn } from "@/lib/utils/cn";
import type { Challenge, ChallengeStatus, CloudProvider } from "@/types/cloud";

const PROVIDERS: CloudProvider[] = ["gcp", "aws", "vercel", "railway", "supabase"];
const STATUSES: ChallengeStatus[] = [
  "interested",
  "applied",
  "in_progress",
  "completed",
  "expired",
  "skipped",
];

export function ChallengeTracker({
  challenges,
  prefill,
}: {
  challenges: Challenge[];
  prefill?: ChallengePrefill;
}) {
  const [providerFilter, setProviderFilter] = useState<CloudProvider | "all">("all");
  const [statusFilter, setStatusFilter] = useState<ChallengeStatus | "all">("all");

  const filtered = useMemo(() => {
    return challenges.filter((c) => {
      if (providerFilter !== "all" && c.provider !== providerFilter) return false;
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      return true;
    });
  }, [challenges, providerFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChallengeForm prefill={prefill} />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setProviderFilter("all")}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium",
            providerFilter === "all"
              ? "bg-[var(--accent-muted)] text-[var(--accent)]"
              : "text-[var(--text-secondary)] hover:bg-[var(--glass-bg)]"
          )}
        >
          Todos
        </button>
        {PROVIDERS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setProviderFilter(p)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium uppercase",
              providerFilter === p
                ? "bg-[var(--accent-muted)] text-[var(--accent)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--glass-bg)]"
            )}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium",
            statusFilter === "all"
              ? "bg-[var(--accent-muted)] text-[var(--accent)]"
              : "text-[var(--text-secondary)] hover:bg-[var(--glass-bg)]"
          )}
        >
          Cualquier estado
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium",
              statusFilter === s
                ? "bg-[var(--accent-muted)] text-[var(--accent)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--glass-bg)]"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {challenges.length === 0
            ? "Sin retos registrados. Agrega uno manualmente o usa Track en el directorio de programas."
            : "Ningún reto coincide con los filtros seleccionados."}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((challenge) => (
            <li key={challenge.id}>
              <ChallengeCard challenge={challenge} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
