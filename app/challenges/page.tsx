import { ChallengeTracker } from "@/components/challenges/challenge-tracker";
import type { ChallengePrefill } from "@/components/challenges/challenge-form";
import { SectionLayout } from "@/components/layout/section-layout";
import { getChallenges } from "@/lib/api/client";
import { getAccessToken } from "@/lib/supabase/server";
import type { ChallengeCategory, CloudProvider } from "@/types/cloud";

const VALID_PROVIDERS = new Set(["gcp", "aws", "vercel", "railway", "supabase"]);
const VALID_CATEGORIES = new Set([
  "hackathon",
  "education",
  "startup",
  "event",
  "referral",
  "other",
]);

function parsePrefill(searchParams?: {
  programId?: string;
  title?: string;
  provider?: string;
  url?: string;
  category?: string;
}): ChallengePrefill | undefined {
  if (!searchParams?.title && !searchParams?.programId) return undefined;
  const prefill: ChallengePrefill = {};
  if (searchParams.programId) prefill.programId = searchParams.programId;
  if (searchParams.title) prefill.title = searchParams.title;
  if (searchParams.url) prefill.officialUrl = searchParams.url;
  if (searchParams.provider && VALID_PROVIDERS.has(searchParams.provider)) {
    prefill.provider = searchParams.provider as CloudProvider;
  }
  if (searchParams.category && VALID_CATEGORIES.has(searchParams.category)) {
    prefill.category = searchParams.category as ChallengeCategory;
  }
  return prefill;
}

export default async function ChallengesPage({
  searchParams,
}: {
  searchParams?: {
    programId?: string;
    title?: string;
    provider?: string;
    url?: string;
    category?: string;
  };
}) {
  const accessToken = await getAccessToken();
  const { data: challenges } = await getChallenges(accessToken);
  const prefill = parsePrefill(searchParams);

  return (
    <SectionLayout
      title="Retos legales"
      description="Seguimiento de hackathons, programas educativos y créditos cloud — GCP · AWS · Vercel · Railway · Supabase"
    >
      <ChallengeTracker challenges={challenges ?? []} prefill={prefill} />
    </SectionLayout>
  );
}
