"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, Loader2, Lock, Sparkles } from "lucide-react";
import type { DraftItem, Dropped } from "@/app/api/ai-plan/repair";
import { AiNotice } from "@/components/ai-plan/ai-notice";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { campaigns } from "@/lib/campaigns";
import { formatDate, todayISO } from "@/lib/dates";
import { pipelineInfo } from "@/lib/workflow";

type Fixed = { publish_date: string; title: string; locked: boolean };
type Preview = { items: DraftItem[]; dropped: Dropped[]; fixed: Fixed[]; note?: string };

const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * 86_400_000).toISOString().slice(0, 10);
const day = (iso: string) => formatDate(iso, { weekday: "short", day: "numeric", month: "short" });
const campaignName = (tag: string | null) => campaigns.find((c) => c.tag === tag)?.name ?? "Tanpa kampanye";

/** "Generate rencana mingguan": form → preview with per-item checkbox → save as IDEA cards. Mount anywhere. */
export function GeneratePlanDialog({ onSaved }: { onSaved?: (count: number) => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(todayISO);
  const [end, setEnd] = useState(() => addDays(todayISO(), 6));
  const [tags, setTags] = useState<string[]>(() => campaigns.map((c) => c.tag));
  const [perWeek, setPerWeek] = useState(5);
  const [busy, setBusy] = useState<"preview" | "save" | null>(null);
  const [error, setError] = useState<{ text: string; ai?: boolean } | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [saved, setSaved] = useState<number | null>(null);

  async function post(body: object) {
    const res = await fetch("/api/ai-plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError({ text: data.error ?? "Terjadi kesalahan. Coba lagi.", ai: res.status === 503 });
      return null;
    }
    return data;
  }

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setBusy("preview");
    setError(null);
    setSaved(null);
    const data: Preview | null = await post({ start_date: start, end_date: end, campaign_tags: tags, posts_per_week: perWeek });
    setBusy(null);
    if (!data) return;
    setPreview(data);
    setPicked(new Set(data.items.map((_, i) => i)));
  }

  async function save() {
    if (!preview) return;
    setBusy("save");
    setError(null);
    const items = preview.items.filter((_, i) => picked.has(i));
    const data = await post({ commit: true, start_date: start, end_date: end, items });
    setBusy(null);
    if (!data) return;
    setSaved(data.created.length);
    setPreview(null);
    onSaved?.(data.created.length);
    router.refresh();
  }

  const toggle = (i: number, on: boolean) =>
    setPicked((s) => {
      const n = new Set(s);
      if (on) n.add(i);
      else n.delete(i);
      return n;
    });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="h-11 gap-2 px-5" />}>
        <Sparkles aria-hidden />
        Generate rencana mingguan
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto p-6 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Generate rencana mingguan</DialogTitle>
          <DialogDescription>
            AI menyusun draf mengikuti aturan kampanye. Slot terkunci dan yang sudah terjadwal tetap di tempatnya. Tidak
            ada yang tersimpan sebelum kamu menekan Simpan.
          </DialogDescription>
        </DialogHeader>

        {preview ? (
          <PreviewList preview={preview} picked={picked} toggle={toggle} />
        ) : (
          <form id="ai-plan-form" onSubmit={generate} className="grid gap-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="grid gap-2">
                <Label htmlFor="plan-start">Mulai</Label>
                <Input id="plan-start" type="date" required value={start} onChange={(e) => setStart(e.target.value)} className="h-11" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="plan-end">Selesai</Label>
                <Input id="plan-end" type="date" required min={start} value={end} onChange={(e) => setEnd(e.target.value)} className="h-11" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="plan-freq">Konten per minggu</Label>
                <Input
                  id="plan-freq"
                  type="number"
                  min={1}
                  max={14}
                  required
                  value={perWeek}
                  onChange={(e) => setPerWeek(Number(e.target.value))}
                  className="h-11"
                />
              </div>
            </div>
            <fieldset className="grid gap-3">
              <legend className="mb-3 text-sm font-medium">Kampanye</legend>
              {campaigns.map((c) => (
                <Label key={c.tag} className="min-h-11 cursor-pointer gap-3 font-normal">
                  <Checkbox
                    checked={tags.includes(c.tag)}
                    onCheckedChange={(on) => setTags((t) => (on ? [...t, c.tag] : t.filter((x) => x !== c.tag)))}
                  />
                  {c.name}
                </Label>
              ))}
            </fieldset>
            {saved !== null && (
              <p role="status" className="text-sm font-medium text-primary">
                {saved} ide tersimpan ke planner dengan status Ide.
              </p>
            )}
          </form>
        )}

        {error && (error.ai ? <AiNotice message={error.text} /> : <p role="alert" className="text-sm text-destructive">{error.text}</p>)}

        <DialogFooter className="-mx-6 -mb-6 p-4 px-6">
          {preview ? (
            <>
              <Button variant="outline" className="h-11 px-4" onClick={() => setPreview(null)} disabled={busy !== null}>
                Ubah pengaturan
              </Button>
              <Button className="h-11 gap-2 px-5" onClick={save} disabled={busy !== null || picked.size === 0}>
                {busy === "save" ? <Loader2 aria-hidden className="animate-spin" /> : <CalendarPlus aria-hidden />}
                Simpan ke planner ({picked.size})
              </Button>
            </>
          ) : (
            <Button type="submit" form="ai-plan-form" className="h-11 gap-2 px-5" disabled={busy !== null || tags.length === 0}>
              {busy === "preview" ? <Loader2 aria-hidden className="animate-spin" /> : <Sparkles aria-hidden />}
              {busy === "preview" ? "Menyusun draf…" : "Buat draf"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PreviewList({ preview, picked, toggle }: { preview: Preview; picked: Set<number>; toggle: (i: number, on: boolean) => void }) {
  return (
    <div className="grid gap-4">
      {preview.fixed.length > 0 && (
        <div className="rounded-xl bg-muted/70 p-4 text-sm">
          <p className="font-semibold">Slot tetap (tidak diubah)</p>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            {preview.fixed.map((f) => (
              <li key={`${f.publish_date}-${f.title}`} className="flex items-center gap-2">
                {f.locked && <Lock aria-label="Terkunci" className="size-3.5 shrink-0 text-navy" />}
                <span className="tabular-nums">{day(f.publish_date)}</span> · {f.title}
              </li>
            ))}
          </ul>
        </div>
      )}
      {preview.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{preview.note ?? "Tidak ada draf yang lolos aturan. Coba ubah periode atau kampanye."}</p>
      ) : (
        <ul className="grid gap-3">
          {preview.items.map((item, i) => (
            <li key={i} className="rounded-xl ring-1 ring-border">
              <Label className="cursor-pointer items-start gap-3 p-4 font-normal">
                <Checkbox className="mt-1" checked={picked.has(i)} onCheckedChange={(on) => toggle(i, on)} />
                <span className="grid min-w-0 gap-1">
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {day(item.publish_date)} · {campaignName(item.campaign_tag)} · {pipelineInfo[item.pipeline].label}
                  </span>
                  <span className="font-semibold text-foreground">{item.title}</span>
                  <span className="text-muted-foreground leading-relaxed">{item.hook_3sec}</span>
                </span>
              </Label>
            </li>
          ))}
        </ul>
      )}
      {preview.dropped.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {preview.dropped.length} draf dibuang otomatis karena melanggar aturan: {[...new Set(preview.dropped.map((d) => d.reason))].join(", ")}.
        </p>
      )}
    </div>
  );
}
