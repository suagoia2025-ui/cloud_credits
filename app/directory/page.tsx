import { ProgramList } from "@/components/directory/program-list";
import { SectionLayout } from "@/components/layout/section-layout";
import { getCreditProgramsWithFallback } from "@/lib/api/client";

export default async function DirectoryPage() {
  const programs = await getCreditProgramsWithFallback();
  return (
    <SectionLayout
      title="Directorio de créditos"
      description="Programas oficiales y legales para obtener créditos en GCP, AWS, Vercel, Railway y Supabase"
    >
      <ProgramList programs={programs} />
    </SectionLayout>
  );
}
