"use client";

import { useRef, useState } from "react";
import { Check, Copy, Loader2, RefreshCw, Save, Sparkles } from "lucide-react";
import ctaBank from "../../../../../shared/data/cta-bank.json";
import { AiNotice } from "@/components/ai-plan/ai-notice";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { campaigns } from "@/lib/campaigns";
import { pipelineTypes } from "@/lib/job-spec";
import { frameworks, type FrameworkId } from "@/lib/prompts";
import { cn } from "@/lib/utils";
import { pipelineInfo } from "@/lib/workflow";

type Pipeline = (typeof pipelineTypes)[number];
const NONE = "none";
const campaignItems = [{ value: NONE, label: "Tanpa kampanye" }, ...campaigns.map((c) => ({ value: c.tag, label: c.name }))];
const pipelineItems = pipelineTypes.map((p) => ({ value: p, label: pipelineInfo[p].label }));

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function CaptionStudio() {
  const [context, setContext] = useState("");
  const [campaign, setCampaign] = useState<string>(NONE);
  const [pipeline, setPipeline] = useState<Pipeline>("TYPE_B_MOTION_DONASI");
  const [framework, setFramework] = useState<FrameworkId>("storytelling-empatik");
  const [result, setResult] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<{ text: string; ai?: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function generate() {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setError(null);
    setResult("");
    setStreaming(true);
    try {
      const res = await fetch("/api/ai-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context, campaign_tag: campaign === NONE ? null : campaign, pipeline, framework }),
        signal: ac.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        setError({ text: data.issues?.[0]?.message ?? data.error ?? "Gagal membuat caption.", ai: res.status === 503 });
        return;
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        setResult((r) => r + value);
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") setError({ text: "Koneksi ke AI terputus. Coba buat ulang." });
    } finally {
      if (abortRef.current === ac) setStreaming(false);
    }
  }

  /** Insert at the caret of the result editor (or append when it has no focus history). */
  function insert(text: string) {
    const el = resultRef.current;
    const startPos = el?.selectionStart ?? result.length;
    const endPos = el?.selectionEnd ?? result.length;
    const before = result.slice(0, startPos);
    const sep = before && !/\s$/.test(before) ? (text.startsWith("#") ? " " : "\n\n") : "";
    const next = before + sep + text + result.slice(endPos);
    setResult(next);
    const caret = startPos + sep.length + text.length;
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form
        className="grid content-start gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          generate();
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="studio-context">Konteks & poin kunci</Label>
          <Textarea
            id="studio-context"
            required
            minLength={10}
            maxLength={4000}
            rows={7}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Contoh: Bu Sumi (68) tetap menjahit masker untuk dijual di pasar. Ingin menyorot kemandiriannya dan mengajak dukungan modal usaha."
            className="min-h-40"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label id="studio-campaign-label">Kampanye</Label>
            <Select items={campaignItems} value={campaign} onValueChange={(v) => setCampaign(v ?? NONE)}>
              <SelectTrigger aria-labelledby="studio-campaign-label" className="h-11! w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {campaignItems.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label id="studio-pipeline-label">Pipeline video</Label>
            <Select items={pipelineItems} value={pipeline} onValueChange={(v) => v && setPipeline(v)}>
              <SelectTrigger aria-labelledby="studio-pipeline-label" className="h-11! w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pipelineItems.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <fieldset>
          <legend className="mb-3 text-sm font-medium">Kerangka persuasi</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {frameworks.map((f) => (
              <label
                key={f.id}
                className={cn(
                  "flex min-h-11 cursor-pointer flex-col rounded-xl p-3 ring-1 ring-border transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                  framework === f.id && "bg-secondary ring-primary",
                )}
              >
                <input
                  type="radio"
                  name="framework"
                  value={f.id}
                  checked={framework === f.id}
                  onChange={() => setFramework(f.id)}
                  className="sr-only"
                />
                <span className="text-sm font-semibold">{f.label}</span>
                <span className="text-xs text-muted-foreground">{f.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Button type="submit" className="h-11 gap-2 px-5 sm:w-fit" disabled={streaming}>
          {streaming ? <Loader2 aria-hidden className="animate-spin" /> : <Sparkles aria-hidden />}
          {streaming ? "Menulis…" : "Tulis caption"}
        </Button>
      </form>

      <section aria-labelledby="studio-result-heading" className="grid content-start gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="studio-result-heading" className="mr-auto text-lg font-bold">
            Hasil
          </h2>
          <Button
            variant="outline"
            className="h-11 gap-2 px-4"
            disabled={!result || streaming}
            onClick={async () => {
              if (await copyText(result)) {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }
            }}
          >
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
            {copied ? "Tersalin" : "Salin"}
          </Button>
          <Button variant="outline" className="h-11 gap-2 px-4" disabled={streaming || context.trim().length < 10} onClick={generate}>
            <RefreshCw aria-hidden />
            Buat ulang
          </Button>
        </div>

        {error && (error.ai ? <AiNotice message={error.text} /> : <p role="alert" className="text-sm text-destructive">{error.text}</p>)}

        <Textarea
          ref={resultRef}
          aria-label="Hasil caption, bisa diedit"
          aria-busy={streaming}
          readOnly={streaming}
          rows={14}
          value={result}
          onChange={(e) => setResult(e.target.value)}
          placeholder="Caption akan muncul di sini. Kamu bisa mengeditnya dan menyisipkan CTA dari bank di bawah."
          className="min-h-80 bg-card leading-relaxed"
        />

        <SaveToContent caption={result} disabled={!result || streaming} />
        <CtaBank onInsert={insert} campaign={campaign} />
      </section>
    </div>
  );
}

type ContentOption = { id: string; title: string; publish_date: string | null };

function SaveToContent({ caption, disabled }: { caption: string; disabled: boolean }) {
  const [items, setItems] = useState<ContentOption[] | null>(null);
  const [selected, setSelected] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setMsg(null);
    setBusy(true);
    try {
      const res = await fetch("/api/content");
      if (res.status === 404) return setMsg({ text: "Daftar konten belum tersedia. Salin caption ini dulu, lalu tempel di kartu konten." });
      if (!res.ok) return setMsg({ text: "Gagal memuat daftar konten." });
      const data = await res.json();
      const rows: ContentOption[] = Array.isArray(data) ? data : (data.items ?? []);
      setItems(rows);
      setSelected(rows[0]?.id ?? "");
      if (rows.length === 0) setMsg({ text: "Belum ada kartu konten. Buat kartu di Planner atau lewat Generate rencana mingguan." });
    } catch {
      setMsg({ text: "Gagal memuat daftar konten." });
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/content/${encodeURIComponent(selected)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption }),
      });
      const data = await res.json().catch(() => ({}));
      setMsg(res.ok ? { text: "Caption tersimpan ke kartu konten.", ok: true } : { text: data.error ?? "Gagal menyimpan caption." });
    } catch {
      setMsg({ text: "Gagal menyimpan caption." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3 rounded-xl bg-muted/70 p-4">
      {items && items.length > 0 ? (
        <div className="flex flex-wrap items-end gap-2">
          <div className="grid min-w-0 flex-1 gap-2">
            <Label htmlFor="studio-target">Simpan ke kartu</Label>
            <select
              id="studio-target"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="h-11 w-full min-w-0 rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.publish_date ? `${i.publish_date} · ` : ""}
                  {i.title}
                </option>
              ))}
            </select>
          </div>
          <Button className="h-11 gap-2 px-4" disabled={disabled || busy || !selected} onClick={save}>
            <Save aria-hidden />
            Simpan
          </Button>
        </div>
      ) : (
        <Button variant="secondary" className="h-11 gap-2 px-4 sm:w-fit" disabled={disabled || busy} onClick={load}>
          {busy ? <Loader2 aria-hidden className="animate-spin" /> : <Save aria-hidden />}
          Simpan ke konten
        </Button>
      )}
      {msg && (
        <p role="status" className={cn("text-sm", msg.ok ? "font-medium text-primary" : "text-muted-foreground")}>
          {msg.text}
        </p>
      )}
    </div>
  );
}

function CtaBank({ onInsert, campaign }: { onInsert: (text: string) => void; campaign: string }) {
  // Matching-campaign CTAs first, then general ones.
  const ctas = [...ctaBank.cta].sort((a, b) => Number(b.campaign_tag === campaign) - Number(a.campaign_tag === campaign));
  return (
    <section aria-labelledby="cta-bank-heading" className="grid gap-4 rounded-xl p-4 ring-1 ring-border">
      <div>
        <h3 id="cta-bank-heading" className="text-sm font-bold">
          Bank CTA & hashtag
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">Klik untuk menyisipkan di posisi kursor, atau salin.</p>
      </div>
      <ul className="grid gap-2">
        {[...ctaBank.fixed, ...ctas].map((c) => (
          <li key={c.label + c.text} className="flex items-stretch gap-1">
            <button
              type="button"
              onClick={() => onInsert(c.text)}
              className="min-h-11 min-w-0 flex-1 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <span className="block text-xs font-semibold text-navy">{c.label}</span>
              <span className="block break-words text-muted-foreground">{c.text}</span>
            </button>
            <Button variant="ghost" className="size-11 shrink-0" aria-label={`Salin ${c.label}`} onClick={() => copyText(c.text)}>
              <Copy aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        {ctaBank.hashtags.map((h) => (
          <button
            key={h}
            type="button"
            onClick={() => onInsert(h)}
            className="min-h-11 rounded-full bg-secondary px-3 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {h}
          </button>
        ))}
      </div>
    </section>
  );
}
