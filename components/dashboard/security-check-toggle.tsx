"use client";

import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { patchSecurityCheck } from "@/lib/api/client";
import { createClient } from "@/lib/supabase/client";
import { getProvider } from "@/lib/data/providers";
import type { SecurityCheck } from "@/types/cloud";

export function SecurityCheckToggle({ check }: { check: SecurityCheck }) {
  const router = useRouter();
  const provider =
    check.provider === "global"
      ? "Global"
      : getProvider(check.provider)?.shortName;

  async function markPassed() {
    const supabase = createClient();
    const token = supabase
      ? (await supabase.auth.getSession()).data.session?.access_token
      : undefined;

    const ok = await patchSecurityCheck(check.id, true, token);
    if (ok) router.refresh();
  }

  return (
    <li className="flex items-start justify-between gap-2 text-xs text-[var(--text-secondary)]">
      <div className="flex items-start gap-2">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-warning)]" />
        <span>
          <span className="font-medium text-[var(--text-primary)]">[{provider}]</span>{" "}
          {check.title}
        </span>
      </div>
      <button
        type="button"
        onClick={markPassed}
        className="shrink-0 rounded px-2 py-0.5 text-[10px] font-medium text-[var(--accent)] hover:bg-[var(--accent-muted)]"
      >
        OK
      </button>
    </li>
  );
}
