"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCreditAccount, updateCreditAccount, AUTH_TOKEN_ERROR_MESSAGE } from "@/lib/api/client";
import { getProvider } from "@/lib/data/providers";
import { createClient, getBrowserAccessToken } from "@/lib/supabase/client";
import { alertLevel, remainingCredits, usagePercent } from "@/lib/utils/credits";
import { cn } from "@/lib/utils/cn";
import { GlassCard } from "@/components/shared/glass-card";
import { AwsBillingPanel } from "@/components/dashboard/aws-billing-panel";
import type { CreditAccount } from "@/types/cloud";

const statusStyles = {
  ok: "bg-[var(--status-success)]/15 text-[var(--status-success)]",
  warning: "bg-[var(--status-warning)]/15 text-[var(--status-warning)]",
  critical: "bg-[var(--status-error)]/15 text-[var(--status-error)]",
};

const statusLabels = {
  ok: "Saludable",
  warning: "Atención",
  critical: "Crítico",
};

export function ProviderCard({ account }: { account: CreditAccount }) {
  const router = useRouter();
  const provider = getProvider(account.provider);
  const usage = usagePercent(account);
  const remaining = remainingCredits(account);
  const status = alertLevel(account);

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [label, setLabel] = useState(account.label);
  const [balance, setBalance] = useState(String(account.balance));
  const [consumed, setConsumed] = useState(String(account.consumed));
  const [error, setError] = useState<string | null>(null);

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
    setLoading(true);
    setError(null);

    const token = await getTokenOrError();
    if (!token) {
      setLoading(false);
      return;
    }

    const { data, error: apiError } = await updateCreditAccount(
      account.id,
      {
        label,
        balance: parseFloat(balance),
        consumed: parseFloat(consumed),
      },
      token
    );

    setLoading(false);
    if (data) {
      setEditing(false);
      router.refresh();
      return;
    }
    mapApiError(apiError, "No se pudo actualizar la cuenta de crédito.");
  }

  async function handleDelete() {
    if (!confirm(`¿Eliminar la cuenta "${account.label}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    setLoading(true);
    setError(null);

    const token = await getTokenOrError();
    if (!token) {
      setLoading(false);
      return;
    }

    const { ok, error: apiError } = await deleteCreditAccount(account.id, token);
    setLoading(false);
    if (ok) {
      router.refresh();
      return;
    }
    mapApiError(apiError, "No se pudo eliminar la cuenta de crédito.");
  }

  function handleCancelEdit() {
    setEditing(false);
    setLabel(account.label);
    setBalance(String(account.balance));
    setConsumed(String(account.consumed));
    setError(null);
  }

  if (editing) {
    return (
      <GlassCard className="animate-fade-in">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          Editar cuenta · {provider?.shortName}
        </h3>
        <form onSubmit={handleSave} className="mt-3 space-y-3">
          <div className="space-y-1">
            <label
              htmlFor={`edit-label-${account.id}`}
              className="text-xs font-medium text-[var(--text-muted)]"
            >
              Etiqueta
            </label>
            <input
              id={`edit-label-${account.id}`}
              placeholder="Ej. Producción, Prueba…"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label
                htmlFor={`edit-balance-${account.id}`}
                className="text-xs font-medium text-[var(--text-muted)]"
              >
                Saldo restante (USD)
              </label>
              <input
                id={`edit-balance-${account.id}`}
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor={`edit-consumed-${account.id}`}
                className="text-xs font-medium text-[var(--text-muted)]"
              >
                Consumido (USD)
              </label>
              <input
                id={`edit-consumed-${account.id}`}
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={consumed}
                onChange={(e) => setConsumed(e.target.value)}
                className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
              />
            </div>
          </div>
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
    <GlassCard hover className="animate-fade-in">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg text-sm"
            style={{ backgroundColor: `${provider?.color}22` }}
          >
            {provider?.icon}
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {provider?.shortName}
            </p>
            <p className="text-xs text-[var(--text-muted)]">{account.label}</p>
          </div>
        </div>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
            statusStyles[status]
          )}
        >
          {statusLabels[status]}
        </span>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between">
          <span className="text-xl font-bold text-[var(--text-primary)]">
            ${remaining.toFixed(remaining < 10 ? 2 : 0)}
          </span>
          <span className="text-xs text-[var(--text-muted)]">{usage}% usado</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-3)]">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              status === "critical"
                ? "bg-[var(--status-error)]"
                : status === "warning"
                  ? "bg-[var(--status-warning)]"
                  : "bg-[var(--status-success)]"
            )}
            style={{ width: `${Math.min(usage, 100)}%` }}
          />
        </div>
      </div>

      {account.provider === "aws" ? (
        <AwsBillingPanel lastSyncedAt={account.lastSyncedAt} />
      ) : (
        <p className="mt-3 border-t border-[var(--glass-border)] pt-3 text-[10px] text-[var(--text-muted)]">
          Sync billing — próximamente
        </p>
      )}

      {error ? (
        <p className="mt-3 text-sm text-red-500" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-4 flex gap-2">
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
    </GlassCard>
  );
}
