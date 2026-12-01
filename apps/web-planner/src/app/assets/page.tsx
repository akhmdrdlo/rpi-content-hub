import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { EditorialLoading } from "@/components/editorial-loading";
import { PageHeader } from "@/components/page-header";
import { AssetBrowser } from "@/components/assets/asset-browser";
import { readIndex } from "@/app/api/assets/_lib/asset-index";

export const metadata: Metadata = { title: "Aset" };

export default function Page() {
  return (
    <>
      <PageHeader
        no="05"
        title="Aset"
        accent="Media"
        tags={["Foto & Video", "Audio", "Safe Path"]}
        description="Foto, video, dan audio kegiatan Rumah Pelopor. Salin path-nya ke kartu Planner supaya job render memakai file yang memang ada."
      />
      <Suspense fallback={<EditorialLoading label="Memuat indeks aset media…" variant="grid" />}>
        <AssetData />
      </Suspense>
    </>
  );
}

async function AssetData() {
  await io();
  return <AssetBrowser assets={await readIndex()} />;
}
