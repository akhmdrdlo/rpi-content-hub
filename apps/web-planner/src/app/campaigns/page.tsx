import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CampaignsManager } from "@/components/campaigns/campaigns-manager";
import { EditorialLoading } from "@/components/editorial-loading";
import { PageHeader } from "@/components/page-header";
import { listCampaigns } from "@/lib/campaigns-store";

export const metadata: Metadata = { title: "Kampanye" };

export default function CampaignsPage() {
  return (
    <>
      <PageHeader
        no="08"
        title="Kampanye"
        accent="Aktif"
        tags={["Dashboard", "Kalender", "Ritme"]}
        description="Buat kampanye penggalangan atau ritme dakwah baru, lalu hubungkan otomatis ke Dashboard dan penanda tanggal di Kalender Planner."
      />
      <Suspense fallback={<EditorialLoading label="Memuat daftar kampanye…" variant="grid" />}>
        <CampaignsData />
      </Suspense>
    </>
  );
}

async function CampaignsData() {
  await connection();
  return <CampaignsManager initial={await listCampaigns()} />;
}
