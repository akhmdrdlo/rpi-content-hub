import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { loadQueue } from "@/lib/queue";
import { EditorialLoading } from "@/components/editorial-loading";
import { PageHeader } from "@/components/page-header";
import { RenderQueueClient } from "@/components/queue/render-queue-client";

export const metadata: Metadata = { title: "Antrean Render" };

export default function QueuePage() {
  return (
    <>
      <PageHeader
        no="07"
        title="Antrean Render"
        accent="Video Studio"
        tags={["9:16", "1080×1920", "30fps"]}
        description="Pantau job JSON yang siap dirender oleh Remotion Video Studio, salin perintah render, lalu tandai selesai setelah lolos QA."
      />
      <Suspense fallback={<EditorialLoading label="Memuat antrean render Video Studio…" variant="grid" />}>
        <QueueData />
      </Suspense>
    </>
  );
}

async function QueueData() {
  await connection();
  return <RenderQueueClient initial={await loadQueue()} />;
}
