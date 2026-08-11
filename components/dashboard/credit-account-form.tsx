"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCreditAccount, AUTH_TOKEN_ERROR_MESSAGE } from "@/lib/api/client";
import { createClient, getBrowserAccessToken } from "@/lib/supabase/client";
import { GlassCard } from "@/components/shared/glass-card";
import type { CloudProvider } from "@/types/cloud";

const PROVIDERS: CloudProvider[] = ["gcp", "aws", "vercel", "railway", "supabase"];

export function CreditAccountForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState<CloudProvider>("aws");
  const [label, setLabel] = useState("");
  const [balance, setBalance] = useState("0");
  const [consumed, setConsumed] = useState("0");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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

    const { data: result, error: apiError } = await createCreditAccount(
      {
        provider,
        label,
        balance: parseFloat(balance),
        consumed: parseFloat(consumed),
        expiresAt: null,
        alertThresholds: { warning: 70, critical: 90 },
      },
      token
    );

    setLoading(false);
    if (result) {
      setOpen(false);
      setLabel("");
      setBalance("0");
      setConsumed("0");
      router.refresh();
      return;
    }
    if (apiError?.status === 401) {
      setError(AUTH_TOKEN_ERROR_MESSAGE);
      return;
    }
    setError(apiError?.message ?? "No se pudo guardar la cuenta de crédito.");
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-[var(--glass-border)] px-3 py-1.5 text-sm text-[var(--accent)] hover:bg-[var(--accent-muted)]"
      >
        + Nueva cuenta
      </button>
    );
  }

  return (
    <GlassCard>
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
        Nueva cuenta de crédito
      </h3>
      <form onSubmit={handleSubmit} className="mt-3 space-y-3">
        <div className="space-y-1">
          <label htmlFor="new-credit-provider" className="text-xs font-medium text-[var(--text-muted)]">
            Proveedor
          </label>
          <select
            id="new-credit-provider"
            value={provider}
            onChange={(e) => setProvider(e.target.value as CloudProvider)}
            className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
          >
            {PROVIDERS.map((p) => (
              <option key={p} value={p}>
                {p.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="new-credit-label" className="text-xs font-medium text-[var(--text-muted)]">
            Etiqueta
          </label>
          <input
            id="new-credit-label"
            placeholder="Ej. Producción, Prueba…"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label htmlFor="new-credit-balance" className="text-xs font-medium text-[var(--text-muted)]">
              Saldo restante (USD)
            </label>
            <input
              id="new-credit-balance"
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
            <label htmlFor="new-credit-consumed" className="text-xs font-medium text-[var(--text-muted)]">
              Consumido (USD)
            </label>
            <input
              id="new-credit-consumed"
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
