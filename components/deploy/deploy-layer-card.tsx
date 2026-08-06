import { getProvider } from "@/lib/data/providers";
import { cn } from "@/lib/utils/cn";
import { GlassCard } from "@/components/shared/glass-card";
import type { LayerRecommendation } from "@/lib/deploy/types";
import { LAYER_LABELS } from "@/lib/deploy/types";

const fitStyles = {
  good: "bg-[var(--status-success)]/15 text-[var(--status-success)]",
  low: "bg-[var(--status-warning)]/15 text-[var(--status-warning)]",
  none: "bg-[var(--status-error)]/15 text-[var(--status-error)]",
};

const fitLabels = {
  good: "Créditos OK",
  low: "Créditos bajos",
  none: "Sin créditos",
};

export function DeployLayerCard({ recommendation }: { recommendation: LayerRecommendation }) {
  const meta = getProvider(recommendation.provider);

  return (
    <GlassCard>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {LAYER_LABELS[recommendation.layer]}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-sm"
              style={{ backgroundColor: `${meta?.color ?? "#888"}22` }}
            >
              {meta?.icon}
            </span>
            <p className="text-lg font-semibold text-[var(--text-primary)]">
              {meta?.shortName ?? recommendation.provider.toUpperCase()}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
            fitStyles[recommendation.creditFit]
          )}
        >
          {fitLabels[recommendation.creditFit]}
        </span>
      </div>
      <p className="mt-3 text-sm text-[var(--text-secondary)]">{recommendation.rationale}</p>
      {recommendation.warnings.length > 0 && (
        <ul className="mt-3 space-y-1">
          {recommendation.warnings.map((warning) => (
            <li key={warning} className="text-xs text-[var(--status-warning)]" role="alert">
              {warning}
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
