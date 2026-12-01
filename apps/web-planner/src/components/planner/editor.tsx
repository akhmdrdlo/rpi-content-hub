"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import type { DalilOption } from "@/app/api/content/shared";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { campaigns as defaultCampaigns, type Campaign } from "@/lib/campaigns";
import type { ContentItem } from "@/lib/store";
import { allStatuses, pipelineInfo, ruleError, skitFormatInfo, usesSource } from "@/lib/workflow";

export type Draft = Omit<ContentItem, "id" | "created_at" | "updated_at" | "source" | "reference_video_id"> & { id?: string };

type Props = {
  draft: Draft | null;
  dalil: DalilOption[];
  campaigns?: Campaign[];
  onClose: () => void;
  onSave: (d: Draft) => Promise<string | null>;
  onDelete: (id: string) => Promise<string | null>;
};

const field = "h-11";
const selectCls =
  "h-11 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function Editor({ draft, dalil, campaigns = defaultCampaigns, onClose, onSave, onDelete }: Props) {
  return (
    <Sheet open={draft !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" showCloseButton={false} className="w-full overflow-y-auto sm:max-w-lg!">
        {draft && <EditorForm key={draft.id ?? "new"} initial={draft} dalil={dalil} campaigns={campaigns} onClose={onClose} onSave={onSave} onDelete={onDelete} />}
      </SheetContent>
    </Sheet>
  );
}

function EditorForm({ initial, dalil, campaigns, onClose, onSave, onDelete }: Omit<Props, "draft" | "campaigns"> & { initial: Draft; campaigns: Campaign[] }) {
  const [d, setD] = useState<Draft>(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const hint = ruleError(d); // same rule the server enforces, shown before saving

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const err = await onSave({ ...d, script_points: d.script_points.map((s) => s.trim()).filter(Boolean) });
    setBusy(false);
    if (err) setError(err);
    else onClose();
  }

  async function del() {
    if (!d.id) return;
    if (!confirmDelete) return setConfirmDelete(true);
    setBusy(true);
    const err = await onDelete(d.id);
    setBusy(false);
    if (err) setError(err);
    else onClose();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <SheetTitle className="font-heading text-lg font-bold">{d.id ? "Ubah kartu" : "Tambah ide"}</SheetTitle>
          <SheetDescription>Lengkapi pelan-pelan. Checklist Syariah wajib sebelum Siap render.</SheetDescription>
        </div>
        <Button type="button" variant="ghost" className="size-11" aria-label="Tutup editor" onClick={onClose}>
          <X aria-hidden />
        </Button>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="f-title">Judul</Label>
        <Input id="f-title" className={field} required value={d.title} onChange={(e) => set("title", e.target.value)} autoFocus />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="f-campaign">Kampanye</Label>
          <select id="f-campaign" className={selectCls} value={d.campaign_tag ?? ""} onChange={(e) => set("campaign_tag", e.target.value || null)}>
            <option value="">Tanpa kampanye</option>
            {campaigns.map((c) => (
              <option key={c.tag} value={c.tag}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="f-date">Tanggal tayang</Label>
          <Input id="f-date" type="date" className={field} value={d.publish_date ?? ""} onChange={(e) => set("publish_date", e.target.value || null)} />
        </div>
        <div className="grid gap-2 sm:col-span-2">
          <Label htmlFor="f-status">Status</Label>
          <select id="f-status" className={selectCls} value={d.status} onChange={(e) => set("status", e.target.value as Draft["status"])}>
            {allStatuses.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">Tipe pipeline</legend>
        {(Object.keys(pipelineInfo) as Draft["pipeline"][]).map((p) => (
          <label key={p} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg p-2 ring-1 ring-border has-checked:ring-2 has-checked:ring-primary">
            <input type="radio" name="pipeline" className="mt-1 size-4 accent-primary" checked={d.pipeline === p} onChange={() => set("pipeline", p)} />
            <span>
              <span className="block text-sm font-semibold">{pipelineInfo[p].label}</span>
              <span className="block text-xs text-muted-foreground">{pipelineInfo[p].desc}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="grid gap-2">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="f-hook">Hook 3 detik</Label>
          <span className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
            {d.hook_3sec.length}/120
          </span>
        </div>
        <Input id="f-hook" className={field} maxLength={120} value={d.hook_3sec} onChange={(e) => set("hook_3sec", e.target.value)} />
        <p className="text-xs text-muted-foreground">Menarik tapi jujur, sesuai isi video.</p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="f-description">Deskripsi &amp; konsep detail</Label>
        <Textarea
          id="f-description"
          rows={3}
          placeholder="Jelaskan alur visual, suasana, angle cerita, dan pesan utama yang ingin disampaikan…"
          value={d.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </div>

      {d.pipeline === "TYPE_D_SKITS_DOC" && (
        <fieldset className="grid gap-2 rounded-xl bg-canvas p-3.5 ring-1 ring-border">
          <legend className="px-1 text-xs font-semibold tracking-wide text-navy uppercase">
            Model Skit (1 Orang / 1 Model)
          </legend>
          {(Object.keys(skitFormatInfo) as (keyof typeof skitFormatInfo)[]).map((k) => (
            <label key={k} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg bg-card p-2.5 ring-1 ring-border has-checked:ring-2 has-checked:ring-primary">
              <input
                type="radio"
                name="skit_format"
                className="mt-1 size-4 accent-primary"
                checked={d.skit_format === k}
                onChange={() => set("skit_format", k)}
              />
              <span>
                <span className="block text-sm font-semibold">{skitFormatInfo[k].label}</span>
                <span className="block text-xs text-muted-foreground">{skitFormatInfo[k].desc}</span>
              </span>
            </label>
          ))}
        </fieldset>
      )}

      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="f-full-script">Naskah lengkap (VO / monolog / teks layar)</Label>
          {!d.full_script.trim() && (
            <button
              type="button"
              onClick={() =>
                set(
                  "full_script",
                  d.skit_format === "solo_relatable"
                    ? `[0-3 dtk | Hook Visual]\n1 model memperlihatkan momen nyata di layar (tanpa dialog).\nTeks layar: "${d.hook_3sec || "HOOK UTAMA"}"\n\n[3-25 dtk | Momen Relatable]\nEkspresi tenang / keseharian 1 orang.\nTeks layar berurutan: tulis 2-3 kalimat pendek yang mengena.\n\n[25-35 dtk | Penutup & CTA]\nSenyum hangat.\nTeks layar: Ajakan lembut + @kamipelopor.`
                    : `[0-3 dtk | Opening]\nHost langsung menghadap kamera: "${d.hook_3sec || "Kalimat pembuka yang jujur & relatable"}"\n\n[3-30 dtk | Isi & Pelajaran]\nJelaskan 1 pelajaran inti dengan bahasa hangat dan memuliakan.\n\n[30-40 dtk | Penutup]\nAjakan berbuat baik / bagikan pengingat ini bersama Rumah Pelopor Indonesia.`,
                )
              }
              className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              Isi template naskah
            </button>
          )}
        </div>
        <Textarea
          id="f-full-script"
          rows={6}
          placeholder="Tulis naskah utuh per detik (Opening, Isi/Pelajaran, Teks Layar, dan Penutup)…"
          value={d.full_script}
          onChange={(e) => set("full_script", e.target.value)}
        />
      </div>

      {usesSource(d.pipeline) && (
        <fieldset className="grid gap-3 rounded-xl bg-canvas p-3.5 ring-1 ring-border">
          <legend className="px-1 text-xs font-semibold tracking-wide text-navy uppercase">
            {d.pipeline === "TYPE_A_CLIPPER" ? "Sumber Kajian (Tipe A)" : "Sumber Rekaman (Tipe D)"}
          </legend>
          <div className="grid gap-2">
            <Label htmlFor="f-speaker">{d.pipeline === "TYPE_A_CLIPPER" ? "Nama Ustadz / Pembicara" : "Narasumber / Pemeran"}</Label>
            <Input
              id="f-speaker"
              className={field}
              placeholder={d.pipeline === "TYPE_A_CLIPPER" ? "Ustadz Adi Hidayat · Kajian Subuh" : "Ibu Siti · Lansia Produktif"}
              value={d.speaker}
              onChange={(e) => set("speaker", e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="f-source-file">File lokal di public/ (opsional)</Label>
            <Input
              id="f-source-file"
              className={field}
              placeholder="media/kajian-01.mp4"
              value={d.source_file}
              onChange={(e) => set("source_file", e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="f-source-url">URL YouTube / sumber (opsional)</Label>
            <Input
              id="f-source-url"
              className={field}
              placeholder="https://youtube.com/watch?v=..."
              value={d.source_url}
              onChange={(e) => set("source_url", e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="f-source-start">Mulai (hh:mm:ss)</Label>
              <Input
                id="f-source-start"
                className={field}
                placeholder="00:12:30"
                value={d.source_start}
                onChange={(e) => set("source_start", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="f-source-end">Selesai (hh:mm:ss)</Label>
              <Input
                id="f-source-end"
                className={field}
                placeholder="00:13:15"
                value={d.source_end}
                onChange={(e) => set("source_end", e.target.value)}
              />
            </div>
          </div>
        </fieldset>
      )}

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">Poin naskah</legend>
        {d.script_points.map((pt, i) => (
          <div key={i} className="flex gap-2">
            <Input
              aria-label={`Poin ${i + 1}`}
              className={field}
              value={pt}
              onChange={(e) => set("script_points", d.script_points.map((x, j) => (j === i ? e.target.value : x)))}
            />
            <Button
              type="button"
              variant="ghost"
              className="size-11"
              aria-label={`Hapus poin ${i + 1}`}
              onClick={() => set("script_points", d.script_points.filter((_, j) => j !== i))}
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" className="h-11 w-fit gap-2 px-4" onClick={() => set("script_points", [...d.script_points, ""])}>
          <Plus aria-hidden /> Tambah poin
        </Button>
      </fieldset>

      <div className="grid gap-2">
        <Label htmlFor="f-caption">Caption</Label>
        <Textarea id="f-caption" rows={4} value={d.caption} onChange={(e) => set("caption", e.target.value)} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="f-assets">Path aset (satu per baris)</Label>
        <Textarea
          id="f-assets"
          rows={3}
          placeholder="media/anak-belajar-01.jpg"
          value={d.asset_paths.join("\n")}
          onChange={(e) => set("asset_paths", e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))}
        />
        <p className="text-xs text-muted-foreground">Relatif ke apps/video-studio/public/. Urutannya mengikuti poin naskah.</p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="f-dalil">Dalil</Label>
        <select id="f-dalil" className={selectCls} value={d.dalil_id ?? ""} onChange={(e) => set("dalil_id", e.target.value || null)}>
          <option value="">Tanpa dalil</option>
          {dalil.map((x) => (
            <option key={x.id} value={x.id}>
              {x.source}
            </option>
          ))}
        </select>
        {dalil.length === 0 && (
          <p className="text-xs text-muted-foreground">Belum ada dalil terverifikasi di dalil-bank. Minta ustadz pendamping memverifikasi dulu.</p>
        )}
      </div>

      <fieldset className="grid gap-1 rounded-xl bg-secondary/60 p-3">
        <legend className="sr-only">Checklist Syariah</legend>
        <p className="mb-1 text-sm font-semibold text-secondary-foreground">Checklist Syariah</p>
        <Label className="min-h-11 leading-snug">
          <Checkbox checked={d.dalil_checked} onCheckedChange={(v) => set("dalil_checked", v)} />
          Ayat/hadits sudah dicek keabsahannya (atau konten tanpa dalil)
        </Label>
        <Label className="min-h-11 leading-snug">
          <Checkbox checked={d.dignified_checked} onCheckedChange={(v) => set("dignified_checked", v)} />
          Tidak mengeksploitasi kesedihan penerima manfaat
        </Label>
      </fieldset>

      <Label className="min-h-11 leading-snug">
        <Checkbox checked={d.locked} onCheckedChange={(v) => set("locked", v)} />
        Kunci kartu (tanggal & status tidak bisa digeser)
      </Label>

      {(error || hint) && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error ?? hint}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" className="h-11 px-5" disabled={busy}>
          {busy ? "Menyimpan…" : "Simpan"}
        </Button>
        <Button type="button" variant="outline" className="h-11 px-5" onClick={onClose}>
          Batal
        </Button>
        {d.id && (
          <Button type="button" variant="destructive" className="ml-auto h-11 gap-2 px-4" disabled={busy} onClick={del}>
            <Trash2 aria-hidden />
            {confirmDelete ? "Yakin hapus?" : "Hapus"}
          </Button>
        )}
      </div>
    </form>
  );
}
