"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  deleteBillingConnection,
  getBillingConnections,
  resolveApiErrorMessage,
  syncBilling,
  upsertAwsBillingConnection,
} from "@/lib/api/client";
import { createClient, getBrowserAccessToken } from "@/lib/supabase/client";
import type { BillingConnectionStatus } from "@/types/cloud";

function formatRelative(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "hace un momento";
  if (mins < 60) return `hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `hace ${days} d`;
}

export function AwsBillingPanel({ lastSyncedAt }: { lastSyncedAt?: string | null }) {
  const router = useRouter();
  const [connection, setConnection] = useState<BillingConnectionStatus | null>(null);
  const [connectOpen, setConnectOpen] = useState(false);
  const [accessKeyId, setAccessKeyId] = useState("");
  const [secretAccessKey, setSecretAccessKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadConnection = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;
    const token = await getBrowserAccessToken();
    if (!token) return;
    const { data } = await getBillingConnections(token);
    const aws = data?.find((c) => c.provider === "aws") ?? null;
    setConnection(aws);
  }, []);

  useEffect(() => {
    void loadConnection();
  }, [loadConnection]);

  async function getTokenOrError(): Promise<string | null> {
    const supabase = createClient();
    if (!supabase) {
      setError("Supabase no configurado.");
      return null;
    }
    const token = await getBrowserAccessToken();
    if (!token) {
      setError("Sesión expirada.");
      return null;
    }
    return token;
  }

  function mapApiError(apiError: { status?: number; message: string } | undefined, fallback: string) {
    setError(resolveApiErrorMessage(apiError, fallback));
  }

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const token = await getTokenOrError();
    if (!token) {
      setLoading(false);
      return;
    }
    const { data, error: apiError } = await upsertAwsBillingConnection(
      accessKeyId,
      secretAccessKey,
      token
    );
    setLoading(false);
    if (data) {
      setConnection(data);
      setConnectOpen(false);
      setAccessKeyId("");
      setSecretAccessKey("");
      return;
    }
    mapApiError(apiError, "No se pudo conectar AWS billing.");
  }

  async function handleSync() {
    setLoading(true);
    setError(null);
    const token = await getTokenOrError();
    if (!token) {
      setLoading(false);
      return;
    }
    const { data, error: apiError } = await syncBilling("aws", token);
    setLoading(false);
    if (data) {
      await loadConnection();
      router.refresh();
      return;
    }
    mapApiError(apiError, "No se pudo sincronizar billing AWS.");
  }

  async function handleDisconnect() {
    if (!confirm("¿Desconectar AWS billing? Las credenciales se eliminarán.")) return;
    setLoading(true);
    setError(null);
    const token = await getTokenOrError();
    if (!token) {
      setLoading(false);
      return;
    }
    const { ok, error: apiError } = await deleteBillingConnection("aws", token);
    setLoading(false);
    if (ok) {
      setConnection(null);
      return;
    }
    mapApiError(apiError, "No se pudo desconectar.");
  }

  const isConnected = connection?.status === "connected";
  const syncLabel = formatRelative(lastSyncedAt ?? connection?.lastSyncedAt);

  return (
    <div className="mt-3 border-t border-[var(--glass-border)] pt-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Billing sync
      </p>

      {connectOpen ? (
        <form onSubmit={handleConnect} className="mt-2 space-y-2">
          <input
            type="text"
            required
            autoComplete="off"
            placeholder="AWS Access Key ID"
            value={accessKeyId}
            onChange={(e) => setAccessKeyId(e.target.value)}
            className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs"
          />
          <input
            type="password"
            required
            autoComplete="off"
            placeholder="AWS Secret Access Key"
            value={secretAccessKey}
            onChange={(e) => setSecretAccessKey(e.target.value)}
            className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-[var(--accent)] px-3 py-1 text-xs text-white disabled:opacity-50"
            >
              {loading ? "Guardando…" : "Conectar"}
            </button>
            <button
              type="button"
              onClick={() => setConnectOpen(false)}
              className="text-xs text-[var(--text-secondary)]"
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {!isConnected ? (
            <button
              type="button"
              onClick={() => setConnectOpen(true)}
              disabled={loading}
              className="rounded-lg border border-[var(--glass-border)] px-3 py-1 text-xs text-[var(--accent)] hover:bg-[var(--accent-muted)]"
            >
              Conectar AWS
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleSync}
                disabled={loading}
                className="rounded-lg bg-[var(--accent-muted)] px-3 py-1 text-xs font-medium text-[var(--accent)] disabled:opacity-50"
              >
                {loading ? "Sincronizando… (hasta 1 min)" : "Sync billing"}
              </button>
              <button
                type="button"
                onClick={handleDisconnect}
                disabled={loading}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              >
                Desconectar
              </button>
            </>
          )}
          {syncLabel ? (
            <span className="text-[10px] text-[var(--text-muted)]">Última sync: {syncLabel}</span>
          ) : null}
        </div>
      )}

      {connection?.status === "error" && connection.lastError ? (
        <p className="mt-2 text-xs text-[var(--status-error)]">{connection.lastError}</p>
      ) : null}

      {error ? (
        <p className="mt-2 text-xs text-red-500" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
