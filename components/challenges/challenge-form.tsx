"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createChallenge, AUTH_TOKEN_ERROR_MESSAGE } from "@/lib/api/client";
import { createClient, getBrowserAccessToken } from "@/lib/supabase/client";
import { GlassCard } from "@/components/shared/glass-card";
import type {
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

export type ChallengePrefill = {
  programId?: string;
  title?: string;
  provider?: CloudProvider;
  officialUrl?: string;
  category?: ChallengeCategory;
};

export function ChallengeForm({ prefill }: { prefill?: ChallengePrefill }) {
  const router = useRouter();
  const [open, setOpen] = useState(Boolean(prefill?.title));
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState(prefill?.title ?? "");
  const [provider, setProvider] = useState<CloudProvider>(prefill?.provider ?? "aws");
  const [category, setCategory] = useState<ChallengeCategory>(prefill?.category ?? "other");
  const [status, setStatus] = useState<ChallengeStatus>("interested");
  const [deadline, setDeadline] = useState("");
  const [officialUrl, setOfficialUrl] = useState(prefill?.officialUrl ?? "");
  const [notes, setNotes] = useState("");
  const [programId] = useState(prefill?.programId ?? "");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      setError("Supabase no configurado.");
      return;
    }

    const token = await getBrowserAccessToken();
    if (!token) {
      setLoading(false);
      setError("Sesión expirada. Cierra sesión e inicia de nuevo.");
      return;
    }

    const { data, error: apiError } = await createChallenge(
      {
        title,
        provider,
        category,
        status,
        deadline: deadline || null,
        officialUrl: officialUrl || null,
        notes: notes || null,
        programId: programId || null,
      },
      token
    );

    setLoading(false);
    if (data) {
      setOpen(false);
      setTitle("");
      setDeadline("");
      setNotes("");
      router.refresh();
      return;
    }
    if (apiError?.status === 401) {
      setError(AUTH_TOKEN_ERROR_MESSAGE);
      return;
    }
    setError(apiError?.message ?? "No se pudo guardar el reto.");
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-[var(--glass-border)] px-3 py-1.5 text-sm text-[var(--accent)] hover:bg-[var(--accent-muted)]"
      >
        + Nuevo reto
      </button>
    );
  }

  return (
    <GlassCard>
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">Nuevo reto</h3>
      <form onSubmit={handleSubmit} className="mt-3 space-y-3">
        <input
          placeholder="Título del reto"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value as CloudProvider)}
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
          placeholder="URL oficial (opcional)"
          value={officialUrl}
          onChange={(e) => setOfficialUrl(e.target.value)}
          className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
        />
        <textarea
          placeholder="Notas (opcional)"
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
            {loading ? "Guardando…" : "Guardar"}
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg px-4 py-2 text-sm text-[var(--text-secondary)]"
          >
            Cancelar
          </button>
        </div>
      </form>
    </GlassCard>
  );
}
