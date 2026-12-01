import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { DalilBankClient } from "@/components/dalil/dalil-bank-client";
import { EditorialLoading } from "@/components/editorial-loading";
import { PageHeader } from "@/components/page-header";
import { listDalil } from "@/lib/dalil-store";

export const metadata: Metadata = { title: "Bank Dalil" };

export default function DalilPage() {
  return (
    <>
      <PageHeader
        no="06"
        title="Bank Dalil"
        accent="Terverifikasi"
        tags={["Guardrail Syariah", "Verifikasi Manusia"]}
        description="Satu-satunya sumber ayat Al-Qur'an dan hadits yang boleh dipakai AI maupun Video Studio. Hanya entri terverifikasi yang muncul di Planner."
      />
      <Suspense fallback={<EditorialLoading label="Memuat Bank Dalil terverifikasi…" variant="grid" />}>
        <DalilData />
      </Suspense>
    </>
  );
}

async function DalilData() {
  await connection();
  return <DalilBankClient initial={await listDalil()} />;
}
