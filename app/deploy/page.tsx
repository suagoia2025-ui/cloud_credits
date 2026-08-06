import { DeployWizard } from "@/components/deploy/deploy-wizard";
import { SectionLayout } from "@/components/layout/section-layout";
import { getDashboardDataWithFallback } from "@/lib/api/client";
import { getAccessToken } from "@/lib/supabase/server";

export default async function DeployPage() {
  const accessToken = await getAccessToken();
  const { summary, creditAccounts } = await getDashboardDataWithFallback(accessToken);

  return (
    <SectionLayout
      title="Asesor de deploy"
      description="Recomendaciones multi-cloud según tu perfil de workload, requisitos y créditos disponibles — GCP · AWS · Vercel · Railway · Supabase"
    >
      <DeployWizard
        workspaceContext={{
          creditAccounts,
          summary,
        }}
      />
    </SectionLayout>
  );
}
