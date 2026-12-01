import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { EditorialLoading } from "@/components/editorial-loading";
import { PageHeader } from "@/components/page-header";
import { Planner } from "@/components/planner/planner";
import { todayISO } from "@/lib/dates";
import { listCampaigns } from "@/lib/campaigns-store";
import { list } from "@/lib/store";
import { verifiedDalil } from "@/app/api/content/shared";

export const metadata: Metadata = { title: "Planner" };

export default function PlannerPage() {
  return (
    <>
      <PageHeader
        no="02"
        title="Planner"
        accent="Konten"
        tags={["Masehi & Hijriah", "Syariah Gate"]}
        description="Lihat bulan ini dalam penanggalan Masehi dan Hijriah, lalu gerakkan konten dari ide sampai terjadwal."
      />
      <Suspense fallback={<EditorialLoading label="Menyiapkan Planner & Kalender Hijriah…" variant="board" />}>
        <PlannerData />
      </Suspense>
    </>
  );
}

async function PlannerData() {
  await connection();
  const [items, dalil, campaigns] = await Promise.all([list("content-items"), verifiedDalil(), listCampaigns()]);
  return <Planner initialItems={items} dalil={dalil} campaigns={campaigns} today={todayISO()} />;
}
