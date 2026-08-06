import { GlassCard } from "@/components/shared/glass-card";
import type { DeployAdvisorInput, TrafficTier } from "@/lib/deploy/types";

const TRAFFIC: { value: TrafficTier; label: string }[] = [
  { value: "low", label: "Bajo (<10k req/mes)" },
  { value: "medium", label: "Medio" },
  { value: "high", label: "Alto (>100k req/mes)" },
];

export function DeployStepRequirements({
  input,
  onChange,
  onBack,
  onNext,
}: {
  input: DeployAdvisorInput;
  onChange: (patch: Partial<DeployAdvisorInput>) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const hasComponent =
    input.needsFrontend || input.needsBackend || input.needsDatabase || input.needsAuth;

  function toggle(key: keyof Pick<DeployAdvisorInput, "needsFrontend" | "needsBackend" | "needsDatabase" | "needsAuth">) {
    onChange({ [key]: !input[key] });
  }

  return (
    <GlassCard>
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">Paso 2 — Requisitos</h2>
      <div className="mt-4 space-y-4">
        <div>
          <p className="mb-2 text-xs font-medium text-[var(--text-muted)]">Componentes necesarios</p>
          <div className="flex flex-wrap gap-3">
            {(
              [
                ["needsFrontend", "Frontend"],
                ["needsBackend", "Backend / API"],
                ["needsDatabase", "Base de datos"],
                ["needsAuth", "Auth"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={input[key]}
                  onChange={() => toggle(key)}
                />
                {label}
              </label>
            ))}
          </div>
          {!hasComponent && (
            <p className="mt-2 text-xs text-[var(--status-error)]" role="alert">
              Selecciona al menos un componente.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="traffic" className="mb-2 block text-xs font-medium text-[var(--text-muted)]">
            Tráfico esperado
          </label>
          <select
            id="traffic"
            value={input.trafficTier}
            onChange={(e) => onChange({ trafficTier: e.target.value as TrafficTier })}
            className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
          >
            {TRAFFIC.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={input.securitySensitive}
            onChange={() => onChange({ securitySensitive: !input.securitySensitive })}
          />
          Carga sensible (labs de seguridad, pentest, datos confidenciales)
        </label>
      </div>

      <div className="mt-6 flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg px-4 py-2 text-sm text-[var(--text-secondary)]"
        >
          Atrás
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!hasComponent}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          Ver recomendaciones
        </button>
      </div>
    </GlassCard>
  );
}
