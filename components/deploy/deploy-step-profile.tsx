import { GlassCard } from "@/components/shared/glass-card";
import type { DeployAdvisorInput, WorkloadType } from "@/lib/deploy/types";
import type { ProjectType } from "@/types/cloud";

const WORKLOADS: { value: WorkloadType; label: string; hint: string }[] = [
  { value: "full-stack", label: "Full-stack", hint: "Web app con UI, API, DB y auth" },
  { value: "static-site", label: "Sitio estático", hint: "Landing, docs, marketing" },
  { value: "api-only", label: "API only", hint: "Backend REST/GraphQL sin UI propia" },
  { value: "workers", label: "Workers / jobs", hint: "Colas, cron, procesamiento async" },
];

const ENVIRONMENTS: ProjectType[] = ["production", "staging", "lab", "security"];

export function DeployStepProfile({
  input,
  onChange,
  onNext,
}: {
  input: DeployAdvisorInput;
  onChange: (patch: Partial<DeployAdvisorInput>) => void;
  onNext: () => void;
}) {
  return (
    <GlassCard>
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">Paso 1 — Perfil del workload</h2>
      <div className="mt-4 space-y-4">
        <div>
          <p className="mb-2 text-xs font-medium text-[var(--text-muted)]">Tipo de aplicación</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {WORKLOADS.map((w) => (
              <label
                key={w.value}
                className={`cursor-pointer rounded-xl border p-3 transition-colors ${
                  input.workloadType === w.value
                    ? "border-[var(--accent)] bg-[var(--accent-muted)]"
                    : "border-[var(--glass-border)] hover:bg-[var(--surface-2)]"
                }`}
              >
                <input
                  type="radio"
                  name="workloadType"
                  value={w.value}
                  checked={input.workloadType === w.value}
                  onChange={() => onChange({ workloadType: w.value })}
                  className="sr-only"
                />
                <p className="text-sm font-medium text-[var(--text-primary)]">{w.label}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{w.hint}</p>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="environment" className="mb-2 block text-xs font-medium text-[var(--text-muted)]">
            Entorno
          </label>
          <select
            id="environment"
            value={input.environment}
            onChange={(e) => onChange({ environment: e.target.value as ProjectType })}
            className="w-full rounded-lg border border-[var(--glass-border)] bg-[var(--surface-2)] px-3 py-2 text-sm"
          >
            {ENVIRONMENTS.map((env) => (
              <option key={env} value={env}>
                {env}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm text-white"
        >
          Siguiente
        </button>
      </div>
    </GlassCard>
  );
}
