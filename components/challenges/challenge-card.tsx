"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
import {
  deleteChallenge,
  updateChallenge,
  AUTH_TOKEN_ERROR_MESSAGE,
} from "@/lib/api/client";
import { getProvider } from "@/lib/data/providers";
import { createClient, getBrowserAccessToken } from "@/lib/supabase/client";
import { daysUntil } from "@/lib/utils/credits";
import { cn } from "@/lib/utils/cn";
import { GlassCard } from "@/components/shared/glass-card";
import type {
  Challenge,
  ChallengeCategory,
  ChallengeStatus,
  CloudProvider,
} from "@/types/cloud";

const PROVIDERS: CloudProvider[] = ["gcp", "aws", "vercel", "railway", "supabase"];
const CATEGORIES: ChallengeCategory[] = [
  "hackathon",
  "education",
  "startup",
  "event",
  "referral",
  "other",
];
const STATUSES: ChallengeStatus[] = [
  "interested",
  "applied",
  "in_progress",
  "completed",
  "expired",
  "skipped",
];

function deadlineWarning(deadline: string | null, status: ChallengeStatus): string | null {
  if (!deadline || status === "completed" || status === "expired" || status === "skipped") {
    return null;
  }
  const days = daysUntil(deadline);
  if (days === null) return null;
  if (days <= 7) return `Deadline en ${days} días`;
  return null;
}

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const router = useRouter();
  const provider = getProvider(challenge.provider);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState(challenge.title);
  const [providerId, setProviderId] = useState(challenge.provider);
  const [category, setCategory] = useState(challenge.category);
  const [status, setStatus] = useState(challenge.status);
  const [deadline, setDeadline] = useState(challenge.deadline?.slice(0, 10) ?? "");
  const [officialUrl, setOfficialUrl] = useState(challenge.officialUrl ?? "");
  const [notes, setNotes] = useState(challenge.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  const warn = deadlineWarning(challenge.deadline, challenge.status);

  async function getTokenOrError(): Promise<string | null> {
    const supabase = createClient();
    if (!supabase) {
      setError("Supabase no configurado.");
      return null;
    }
    const token = await getBrowserAccessToken();
    if (!token) {
      setError("Sesión expirada. Cierra sesión e inicia de nuevo.");
      return null;
    }
    return token;
  }

  function mapApiError(apiError: { status?: number; message: string } | undefined, fallback: string) {
    if (apiError?.status === 401) {
      setError(AUTH_TOKEN_ERROR_MESSAGE);
      return;
    }
    setError(apiError?.message ?? fallback);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const token = await getTokenOrError();
    if (!token) {
      setLoading(false);
      return;
    }

    const { data, error: apiError } = await updateChallenge(
      challenge.id,
      {
        title,
        provider: providerId,
        category,
        status,
        deadline: deadline || null,
        officialUrl: officialUrl || null,
        notes: notes || null,
      },
      token
    );

    setLoading(false);
    if (data) {
      setEditing(false);
      router.refresh();
      return;
    }
    mapApiError(apiError, "No se pudo actualizar el reto.");
  }

  async function handleDelete() {
    if (!confirm(`¿Eliminar el reto "${challenge.title}"?`)) return;
    setLoading(true);
    setError(null);
    const token = await getTokenOrError();
    if (!token) {
      setLoading(false);
      return;
    }
    const { ok, error: apiError } = await deleteChallenge(challenge.id, token);
    setLoading(false);
    if (ok) {
      router.refresh();
      return;
    }
    mapApiError(apiError, "No se pudo eliminar el reto.");
  }

  if (editing) {
    return (
      <GlassCard>
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Editar reto</h3>
        <form onSubmit={handleSave} className="mt-3 space-y-3">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
          />
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              value={providerId}
              onChange={(e) => setProviderId(e.target.value as CloudProvider)}
              className="rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {p.toUpperCase()}
                </option>
              ))}
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ChallengeCategory)}
              className="rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ChallengeStatus)}
            className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
          />
          <input
            placeholder="URL oficial"
            value={officialUrl}
            onChange={(e) => setOfficialUrl(e.target.value)}
            className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
          />
          <textarea
            placeholder="Notas"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
          />
          {error ? (
            <p className="text-sm text-red-500" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              Guardar
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg px-4 py-2 text-sm text-[var(--text-secondary)]"
            >
              Cancelar
            </button>
          </div>
        </form>
      </GlassCard>
    );
  }

  return (
    <GlassCard>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm"
            style={{ backgroundColor: `${provider?.color ?? "#888"}22` }}
          >
            {provider?.icon}
          </span>
          <div>
            <p className="font-medium text-[var(--text-primary)]">{challenge.title}</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {challenge.category} · {challenge.status.replace("_", " ")}
              {challenge.deadline ? ` · ${challenge.deadline.slice(0, 10)}` : ""}
            </p>
          </div>
        </div>
        {warn ? (
          <span className="shrink-0 rounded-full bg-[var(--status-warning)]/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--status-warning)]">
            {warn}
          </span>
        ) : null}
      </div>
      {challenge.notes ? (
        <p className="mt-2 text-xs text-[var(--text-secondary)]">{challenge.notes}</p>
      ) : null}
      {challenge.officialUrl ? (
        <a
          href={challenge.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline"
        >
          Programa oficial
          <ExternalLink className="h-3 w-3" />
        </a>
      ) : null}
      {error ? (
        <p className="mt-2 text-sm text-red-500" role="alert">
          {error}
        </p>
      ) : null}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => setEditing(true)}
          disabled={loading}
          className="rounded-lg border border-[var(--glass-border)] px-3 py-1 text-xs text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
        >
          Editar
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className={cn(
            "rounded-lg border border-[var(--status-error)]/30 px-3 py-1 text-xs text-[var(--status-error)] hover:bg-[var(--status-error)]/10"
          )}
        >
          Eliminar
        </button>
      </div>
    </GlassCard>
  );
}
