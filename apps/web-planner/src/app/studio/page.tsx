import type { Metadata } from "next";
import { Suspense } from "react";
import { GeneratePlanDialog } from "@/components/ai-plan/generate-plan-dialog";
import { PageHeader } from "@/components/page-header";
import { CaptionStudio } from "@/components/studio/caption-studio";

export const metadata: Metadata = { title: "Studio" };

export default function Page() {
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          no="04"
          title="Studio"
          accent="Persuasi"
          tags={["Caption AI", "Bank CTA"]}
          description="Tulis caption yang menyentuh tanpa berlebihan. Pilih kerangka persuasi, biarkan AI menyusun draf, lalu rapikan dengan bank CTA resmi."
        />
        <div className="mb-8 shrink-0 sm:mb-0">
          <Suspense fallback={<div className="h-11 w-48 rounded-lg bg-muted" aria-hidden />}>
            <GeneratePlanDialog />
          </Suspense>
        </div>
      </div>
      <CaptionStudio />
    </>
  );
}
