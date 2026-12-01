import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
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
      <Suspense fallback={<div className="h-96 rounded-2xl bg-card ring-1 ring-border" aria-hidden />}>
        <AssetData />
      </Suspense>
    </>
  );
}

async function AssetData() {
  await io();
  return <AssetBrowser assets={await readIndex()} />;
}
