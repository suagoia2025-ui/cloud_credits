"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteProject, updateProject, AUTH_TOKEN_ERROR_MESSAGE } from "@/lib/api/client";
import { createClient, getBrowserAccessToken } from "@/lib/supabase/client";
import { GlassCard } from "@/components/shared/glass-card";
import type { CloudProvider, Project, ProjectType } from "@/types/cloud";

const PROVIDERS: CloudProvider[] = ["gcp", "aws", "vercel", "railway", "supabase"];
const PROJECT_TYPES: ProjectType[] = ["production", "staging", "lab", "security"];

export function ProjectCard({ project }: { project: Project }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(project.name);
  const [type, setType] = useState<ProjectType>(project.type);
  const [monthly, setMonthly] = useState(String(project.monthlyEstimateUsd));
  const [selectedProviders, setSelectedProviders] = useState<CloudProvider[]>(project.providers);
  const [error, setError] = useState<string | null>(null);

  function toggleProvider(provider: CloudProvider) {
    setSelectedProviders((current) =>
      current.includes(provider)
        ? current.filter((p) => p !== provider)
        : [...current, provider]
    );
  }

  async function getTokenOrError(): Promise<string | null> {
    const supabase = createClient();
    if (!supabase) {
      setError("Supabase no configurado. Revisa NEXT_PUBLIC_SUPABASE_* en Vercel y redeploy.");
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
    if (selectedProviders.length === 0) return;

    setLoading(true);
    setError(null);

    const token = await getTokenOrError();
    if (!token) {
      setLoading(false);
      return;
    }

    const { data, error: apiError } = await updateProject(
      project.id,
      {
        name,
        type,
        providers: selectedProviders,
        monthlyEstimateUsd: parseFloat(monthly),
      },
      token
    );

    setLoading(false);
    if (data) {
      setEditing(false);
      router.refresh();
      return;
    }
    mapApiError(apiError, "No se pudo actualizar el proyecto.");
  }

  async function handleDelete() {
    if (!confirm(`¿Eliminar el proyecto "${project.name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    setLoading(true);
    setError(null);

    const token = await getTokenOrError();
    if (!token) {
      setLoading(false);
      return;
    }

    const { ok, error: apiError } = await deleteProject(project.id, token);
    setLoading(false);
    if (ok) {
      router.refresh();
      return;
    }
    mapApiError(apiError, "No se pudo eliminar el proyecto.");
  }

  function handleCancelEdit() {
    setEditing(false);
    setName(project.name);
    setType(project.type);
    setMonthly(String(project.monthlyEstimateUsd));
    setSelectedProviders(project.providers);
    setError(null);
  }

  if (editing) {
    return (
      <GlassCard>
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Editar proyecto</h3>
        <form onSubmit={handleSave} className="mt-3 space-y-3">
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
              onClick={handleCancelEdit}
              disabled={loading}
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
    <li className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface-1)] p-4">
      <p className="font-medium text-[var(--text-primary)]">{project.name}</p>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        {project.type} · ${project.monthlyEstimateUsd}/mes ·{" "}
        {project.providers.map((p) => p.toUpperCase()).join(", ")}
      </p>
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
          className="rounded-lg border border-[var(--glass-border)] px-3 py-1 text-xs text-[var(--text-secondary)] hover:bg-[var(--surface-2)] disabled:opacity-50"
        >
          Editar
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className="rounded-lg border border-[var(--status-error)]/30 px-3 py-1 text-xs text-[var(--status-error)] hover:bg-[var(--status-error)]/10 disabled:opacity-50"
        >
          Eliminar
        </button>
      </div>
    </li>
  );
}
