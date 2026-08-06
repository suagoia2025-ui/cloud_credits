"use client";

import { useMemo, useState } from "react";
import { DeployResults } from "@/components/deploy/deploy-results";
import { DeployStepProfile } from "@/components/deploy/deploy-step-profile";
import { DeployStepRequirements } from "@/components/deploy/deploy-step-requirements";
import { defaultComponentsForWorkload, recommendDeploy } from "@/lib/deploy/recommend";
import type { DeployAdvisorInput, WorkspaceContext } from "@/lib/deploy/types";

const INITIAL_INPUT: DeployAdvisorInput = {
  workloadType: "full-stack",
  environment: "production",
  ...defaultComponentsForWorkload("full-stack"),
  trafficTier: "low",
  securitySensitive: false,
};

export function DeployWizard({ workspaceContext }: { workspaceContext: WorkspaceContext }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [input, setInput] = useState<DeployAdvisorInput>(INITIAL_INPUT);

  const recommendation = useMemo(
    () => (step === 3 ? recommendDeploy(input, workspaceContext) : null),
    [step, input, workspaceContext]
  );

  function patchInput(patch: Partial<DeployAdvisorInput>) {
    setInput((current) => {
      const next = { ...current, ...patch };
      if (patch.workloadType) {
        Object.assign(next, defaultComponentsForWorkload(patch.workloadType));
      }
      return next;
    });
  }

  function restart() {
    setInput(INITIAL_INPUT);
    setStep(1);
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 text-xs font-medium text-[var(--text-muted)]">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={
              step === n
                ? "rounded-full bg-[var(--accent-muted)] px-3 py-1 text-[var(--accent)]"
                : "px-3 py-1"
            }
          >
            {n}. {n === 1 ? "Perfil" : n === 2 ? "Requisitos" : "Resultados"}
          </span>
        ))}
      </div>

      {step === 1 && (
        <DeployStepProfile
          input={input}
          onChange={patchInput}
          onNext={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <DeployStepRequirements
          input={input}
          onChange={patchInput}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}

      {step === 3 && recommendation && (
        <DeployResults
          recommendation={recommendation}
          context={workspaceContext}
          onRestart={restart}
          onBack={() => setStep(2)}
        />
      )}
    </div>
  );
}
