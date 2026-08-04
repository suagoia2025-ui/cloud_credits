import { Shield } from "lucide-react";
import { SecurityCheckToggle } from "@/components/dashboard/security-check-toggle";
import { GlassCard } from "@/components/shared/glass-card";
import type { SecurityCheck } from "@/types/cloud";

interface SecurityWidgetProps {
  score: number;
  passed: number;
  total: number;
  pending: SecurityCheck[];
}

export function SecurityWidget({
  score,
  passed,
  total,
  pending,
}: SecurityWidgetProps) {
  return (
    <GlassCard>
      <div className="flex items-center gap-2">
        <Shield className="h-4 w-4 text-[var(--accent)]" />
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Postura de seguridad
        </h2>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div
          className="relative flex h-20 w-20 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(var(--accent) ${score}%, var(--surface-3) 0)`,
          }}
        >
          <div className="flex h-14 w-14 flex-col items-center justify-center rounded-full bg-[var(--surface-1)]">
            <span className="text-lg font-bold text-[var(--text-primary)]">
              {score}
            </span>
            <span className="text-[9px] text-[var(--text-muted)]">/ 100</span>
          </div>
        </div>
        <div>
          <p className="text-sm text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--status-success)]">
              {passed}
            </span>{" "}
            de {total} checks OK
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            IAM · Secrets · RLS · Billing
          </p>
        </div>
      </div>

      {pending.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-[var(--glass-border)] pt-4">
          {pending.map((check) => (
            <SecurityCheckToggle key={check.id} check={check} />
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
