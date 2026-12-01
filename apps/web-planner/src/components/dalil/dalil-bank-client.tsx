"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Plus, ShieldCheck } from "lucide-react";
import type { DalilEntry } from "@/app/api/dalil/route";
import { Ornament } from "@/components/ornament";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function DalilBankClient({ initial }: { initial: DalilEntry[] }) {
  const [entries, setEntries] = useState<DalilEntry[]>(initial);
  const [reviewer, setReviewer] = useState("Ustadz Pendamping RPI");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [id, setId] = useState("");
  const [source, setSource] = useState("");
  const [arabic, setArabic] = useState("");
  const [translation, setTranslation] = useState("");
  const [categories, setCategories] = useState("sedekah, dakwah");

  async function toggleVerify(entry: DalilEntry) {
    setError(null);
    setBusyId(entry.id);
    try {
      const res = await fetch("/api/dalil", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: entry.id,
          verified: !entry.verified,
          verified_by: !entry.verified ? reviewer : null,
        }),
      });
      const json = await res.json();
      if (!res.ok) return setError(json.error ?? "Gagal memperbarui status dalil.");
      setEntries((prev) => prev.map((x) => (x.id === entry.id ? json.entry : x)));
    } finally {
      setBusyId(null);
    }
  }

  async function addEntry(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusyId("__new__");
    try {
      const res = await fetch("/api/dalil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: id.trim().toUpperCase().replace(/\s+/g, "-"),
          source: source.trim(),
          arabic: arabic.trim() || undefined,
          translation_id: translation.trim(),
          category: categories.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      const json = await res.json();
      if (!res.ok) return setError(json.error ?? "Gagal menambah dalil.");
      setEntries((prev) => [...prev, json.entry]);
      setId("");
      setSource("");
      setArabic("");
      setTranslation("");
      setShowAdd(false);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-gold/35 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid max-w-sm flex-1 gap-2">
          <Label htmlFor="reviewer-name">Nama pemeriksa manusia (untuk verifikasi)</Label>
          <Input
            id="reviewer-name"
            className="h-11"
            value={reviewer}
            onChange={(e) => setReviewer(e.target.value)}
            placeholder="Mis. Ustadz Ahmad"
          />
        </div>
        <Button type="button" className="h-11 gap-2 px-5" onClick={() => setShowAdd((v) => !v)}>
          <Plus aria-hidden />
          {showAdd ? "Tutup form" : "Tambah dalil baru"}
        </Button>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {showAdd && (
        <form onSubmit={addEntry} className="grid gap-4 rounded-2xl bg-card p-6 ring-1 ring-gold/35">
          <h2 className="border-t border-dotted border-gold pt-3 text-base font-bold">Usulan dalil baru</h2>
          <p className="text-xs text-muted-foreground">
            Entri baru selalu disimpan dengan status belum terverifikasi sampai dicek manusia.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="d-id">ID Unik</Label>
              <Input id="d-id" className="h-11" required placeholder="QS-IBRAHIM-7" value={id} onChange={(e) => setId(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="d-source">Sumber</Label>
              <Input id="d-source" className="h-11" required placeholder="QS. Ibrahim: 7" value={source} onChange={(e) => setSource(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="d-arabic">Teks Arab (opsional)</Label>
            <Textarea id="d-arabic" dir="rtl" rows={2} value={arabic} onChange={(e) => setArabic(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="d-trans">Terjemahan Indonesia (Qur&apos;an Kemenag / kitab rujukan)</Label>
            <Textarea id="d-trans" rows={3} required value={translation} onChange={(e) => setTranslation(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="d-cat">Kategori (pisahkan dengan koma)</Label>
            <Input id="d-cat" className="h-11" value={categories} onChange={(e) => setCategories(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Button type="submit" className="h-11 px-5" disabled={busyId === "__new__"}>
              Simpan ke antrean verifikasi
            </Button>
          </div>
        </form>
      )}

      <ul className="grid gap-5 md:grid-cols-2">
        {entries.map((entry, idx) => (
          <li
            key={entry.id}
            className="card-lift animate-fade-up relative isolate flex flex-col justify-between overflow-hidden rounded-2xl bg-card p-6 ring-1 ring-gold/35"
          >
            <Ornament className="absolute -top-14 -right-14 -z-10 size-44 opacity-25" />
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dotted border-gold pt-3">
                <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase tabular-nums">
                  No. {String(idx + 1).padStart(2, "0")} · {entry.id}
                </span>
                <Badge variant={entry.verified ? "default" : "outline"} className="gap-1.5">
                  {entry.verified ? <CheckCircle2 className="size-3.5" aria-hidden /> : <Clock className="size-3.5" aria-hidden />}
                  {entry.verified ? "Terverifikasi" : "Menunggu verifikasi"}
                </Badge>
              </div>
              <h2 className="mt-3 text-lg font-bold text-navy">{entry.source}</h2>
              {entry.arabic && (
                <p dir="rtl" className="mt-4 rounded-xl bg-canvas p-4 text-right text-xl leading-loose text-foreground ring-1 ring-border">
                  {entry.arabic}
                </p>
              )}
              <p className="mt-4 text-sm leading-relaxed text-foreground">“{entry.translation_id}”</p>
              {entry.note && <p className="mt-3 text-xs text-muted-foreground">{entry.note}</p>}
              {entry.category.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {entry.category.map((c) => (
                    <span key={c} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <span className="text-xs text-muted-foreground">
                {entry.verified && entry.verified_by ? `Dicek oleh ${entry.verified_by}` : "Belum aktif di Planner & Video"}
              </span>
              <Button
                type="button"
                variant={entry.verified ? "outline" : "default"}
                className="h-11 gap-2 px-4"
                disabled={busyId === entry.id}
                onClick={() => toggleVerify(entry)}
              >
                <ShieldCheck className="size-4" aria-hidden />
                {entry.verified ? "Batalkan verifikasi" : "Tandai terverifikasi"}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
