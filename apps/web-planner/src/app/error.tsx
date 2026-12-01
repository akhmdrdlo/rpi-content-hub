"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page error:", error);
  }, [error]);

  return (
    <section className="mx-auto max-w-xl rounded-2xl bg-card p-8 ring-1 ring-gold/40">
      <p className="border-t border-dotted border-gold pt-3 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
        Gangguan Sementara
      </p>
      <h2 className="mt-3 text-2xl font-bold text-navy">Halaman gagal dimuat</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {error.message || "Terjadi kendala saat mengambil data. Pastikan koneksi Supabase atau konfigurasi server sudah benar."}
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-xs text-muted-foreground">Kode: {error.digest}</p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="button" className="h-11 gap-2 px-5" onClick={reset}>
          <RotateCcw className="size-4" aria-hidden />
          Coba muat ulang
        </Button>
        <Link href="/" className={buttonVariants({ variant: "outline", className: "h-11 px-5" })}>
          Kembali ke Dashboard
        </Link>
      </div>
    </section>
  );
}
