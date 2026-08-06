import { DeployCreditContext } from "@/components/deploy/deploy-credit-context";
import { DeployLayerCard } from "@/components/deploy/deploy-layer-card";
import { GlassCard } from "@/components/shared/glass-card";
import type { DeployRecommendation, WorkspaceContext } from "@/lib/deploy/types";

export function DeployResults({
  recommendation,
  context,
  onRestart,
  onBack,
}: {
  recommendation: DeployRecommendation;
  context: WorkspaceContext;
  onRestart: () => void;
  onBack: () => void;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <GlassCard>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Paso 3 — Recomendaciones</h2>
          {recommendation.summaryWarnings.length > 0 && (
            <ul className="mt-3 space-y-2">
              {recommendation.summaryWarnings.map((warning) => (
                <li
                  key={warning}
                  className="rounded-lg border border-[var(--status-warning)]/30 bg-[var(--status-warning)]/10 px-3 py-2 text-xs text-[var(--status-warning)]"
                  role="alert"
                >
                  {warning}
                </li>
              ))}
            </ul>
          )}
        </GlassCard>

        <div className="grid gap-4 sm:grid-cols-2">
          {recommendation.layers.map((layer) => (
            <DeployLayerCard key={layer.layer} recommendation={layer} />
          ))}
        </div>

        <div className="flex justify-between">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg px-4 py-2 text-sm text-[var(--text-secondary)]"
          >
            Atrás
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="rounded-lg border border-[var(--glass-border)] px-4 py-2 text-sm text-[var(--accent)]"
          >
            Reiniciar wizard
          </button>
        </div>
      </div>

      <DeployCreditContext
        context={context}
        showEmptyHint={context.creditAccounts.length === 0}
      />
    </div>
  );
}
