import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { EditorialLoading } from "@/components/editorial-loading";
import { PageHeader } from "@/components/page-header";
import { ViralRadar } from "@/components/viral/viral-radar";
import { listCampaigns } from "@/lib/campaigns-store";
import { pipelineTypes } from "@/lib/job-spec";
import { list } from "@/lib/store";
import accounts from "../../../../../shared/data/reference-accounts.json";

export const metadata: Metadata = { title: "Viral Radar" };

export default function Page() {
  return (
    <>
      <PageHeader
        no="03"
        title="Viral"
        accent="Radar"
        tags={["Hook 3 Detik", "Remix Adab"]}
        description="Simpan video yang sedang ramai, bedah hook 3 detik pertamanya, lalu remix jadi ide yang tetap jujur dan sesuai adab."
      />
      <Suspense fallback={<EditorialLoading label="Memuat referensi Viral Radar…" variant="grid" />}>
        <RadarData />
      </Suspense>
    </>
  );
}

async function RadarData() {
  await io();
  const [videos, campaigns] = await Promise.all([list("viral-videos"), listCampaigns()]);
  return (
    <ViralRadar
      videos={videos}
      accounts={accounts as Parameters<typeof ViralRadar>[0]["accounts"]}
      campaigns={campaigns.map(({ tag, name }) => ({ tag, name }))}
      pipelines={pipelineTypes}
      apifyEnabled={Boolean(process.env.APIFY_TOKEN)}
    />
  );
}
