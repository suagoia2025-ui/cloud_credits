import Link from "next/link";
import { DollarSign, Timer } from "lucide-react";
import { getProvider } from "@/lib/data/providers";
import { GlassCard } from "@/components/shared/glass-card";
import type { WorkspaceContext } from "@/lib/deploy/types";

export function DeployCreditContext({
  context,
  showEmptyHint,
}: {
  context: WorkspaceContext;
  showEmptyHint: boolean;
}) {
  const { summary, creditAccounts } = context;

  const byProvider = creditAccounts.reduce<Record<string, number>>((acc, account) => {
    acc[account.provider] = (acc[account.provider] ?? 0) + Math.max(0, account.balance);
    return acc;
  }, {});

  return (
    <GlassCard className="h-fit">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">Contexto FinOps</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <DollarSign className="h-4 w-4 text-[var(--accent)]" />
          <span>
            <span className="font-semibold text-[var(--text-primary)]">
              ${summary.totalCreditsUsd.toFixed(0)}
            </span>{" "}
            disponibles
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Timer className="h-4 w-4 text-[var(--accent)]" />
          <span>
            Runway{" "}
            <span className="font-semibold text-[var(--text-primary)]">
              {summary.runwayDays >= 999 ? "∞" : `${summary.runwayDays} días`}
            </span>
          </span>
        </div>
      </div>

      {showEmptyHint ? (
        <p className="mt-4 text-sm text-[var(--text-muted)]">
          Sin cuentas de crédito.{" "}
          <Link href="/" className="text-[var(--accent)] hover:underline">
            Agrega saldos en el dashboard
          </Link>{" "}
          para afinar las recomendaciones.
        </p>
      ) : (
        <ul className="mt-4 space-y-2 border-t border-[var(--glass-border)] pt-4">
          {Object.entries(byProvider).map(([provider, balance]) => {
            const meta = getProvider(provider);
            return (
              <li
                key={provider}
                className="flex items-center justify-between text-xs text-[var(--text-secondary)]"
              >
                <span>
                  {meta?.icon} {meta?.shortName ?? provider.toUpperCase()}
                </span>
                <span className="font-medium text-[var(--text-primary)]">${balance.toFixed(0)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </GlassCard>
  );
}
