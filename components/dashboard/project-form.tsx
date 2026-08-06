"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createProject } from "@/lib/api/client";
import { createClient, getBrowserAccessToken } from "@/lib/supabase/client";
import { GlassCard } from "@/components/shared/glass-card";
import type { CloudProvider, ProjectType } from "@/types/cloud";

const PROVIDERS: CloudProvider[] = ["gcp", "aws", "vercel", "railway", "supabase"];
const PROJECT_TYPES: ProjectType[] = ["production", "staging", "lab", "security"];

export function ProjectForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<ProjectType>("production");
  const [monthly, setMonthly] = useState("0");
  const [selectedProviders, setSelectedProviders] = useState<CloudProvider[]>(["aws"]);
  const [error, setError] = useState<string | null>(null);

  function toggleProvider(provider: CloudProvider) {
    setSelectedProviders((current) =>
      current.includes(provider)
        ? current.filter((p) => p !== provider)
        : [...current, provider]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedProviders.length === 0) return;

    setLoading(true);
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      setError("Supabase no configurado. Revisa NEXT_PUBLIC_SUPABASE_* en Vercel y redeploy.");
      return;
    }

    const token = await getBrowserAccessToken();
    if (!token) {
      setLoading(false);
      setError("Sesión expirada. Cierra sesión e inicia de nuevo.");
      return;
    }

    const { data: result, error: apiError } = await createProject(
      {
        name,
        type,
        providers: selectedProviders,
        monthlyEstimateUsd: parseFloat(monthly),
      },
      token
    );

    setLoading(false);
    if (result) {
      setOpen(false);
      setName("");
      setMonthly("0");
      setType("production");
      setSelectedProviders(["aws"]);
      router.refresh();
      return;
    }
    if (apiError?.status === 401) {
      setError("Token inválido (401). Verifica SUPABASE_JWT_SECRET en Railway (Legacy JWT Secret).");
      return;
    }
    setError(apiError?.message ?? "No se pudo guardar el proyecto.");
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-[var(--glass-border)] px-3 py-1.5 text-sm text-[var(--accent)] hover:bg-[var(--accent-muted)]"
      >
        + Nuevo proyecto
      </button>
    );
  }

  return (
    <GlassCard>
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">Nuevo proyecto</h3>
      <form onSubmit={handleSubmit} className="mt-3 space-y-3">
        <input
          placeholder="Nombre del proyecto"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as ProjectType)}
          className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
        >
          {PROJECT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <input
          type="number"
          step="0.01"
          min="0"
          placeholder="Consumo mensual est. (USD)"
          value={monthly}
          onChange={(e) => setMonthly(e.target.value)}
          className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap gap-2">
          {PROVIDERS.map((p) => (
            <label key={p} className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={selectedProviders.includes(p)}
                onChange={() => toggleProvider(p)}
              />
              {p.toUpperCase()}
            </label>
          ))}
        </div>
        {error ? (
          <p className="text-sm text-red-500" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading || selectedProviders.length === 0}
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
