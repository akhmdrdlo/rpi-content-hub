"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, CheckCircle2, Flag, Loader2, Lock, Pencil, Plus, Trash2, X } from "lucide-react";
import { Rosette } from "@/components/brand/rosette";
import { Ornament } from "@/components/ornament";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Campaign } from "@/lib/campaigns";
import { pipelineInfo } from "@/lib/workflow";

const DEFAULT_TIERS = [
  { label: "Peduli Belajar", amount: "Rp 50.000" },
  { label: "Sahabat Literasi", amount: "Rp 100.000" },
  { label: "Semangat Cita-Cita", amount: "Rp 150.000" },
  { label: "Generasi Cerdas", amount: "Rp 200.000" },
];

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function CampaignsManager({ initial }: { initial: Campaign[] }) {
  const router = useRouter();
  const [list, setList] = useState<Campaign[]>(initial);
  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [tagEdited, setTagEdited] = useState(false);
  const [pillar, setPillar] = useState<"fundraising" | "dakwah">("fundraising");
  const [tone, setTone] = useState("Hangat, mengajak tanpa memaksa");
  const [mode, setMode] = useState<"phased" | "cadence">("phased");
  const [phaseName, setPhaseName] = useState("Penggalangan");
  const [phaseStart, setPhaseStart] = useState("");
  const [phaseEnd, setPhaseEnd] = useState("2026-12-20");
  const [hardDeadline, setHardDeadline] = useState(true);
  const [perWeekMin, setPerWeekMin] = useState(1);
  const [perWeekMax, setPerWeekMax] = useState(2);
  const [includeTiers, setIncludeTiers] = useState(true);
  const [pipelines, setPipelines] = useState<(keyof typeof pipelineInfo)[]>([
    "TYPE_B_MOTION_DONASI",
    "TYPE_D_SKITS_DOC",
  ]);
  const [busy, setBusy] = useState(false);
  const [editingTag, setEditingTag] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function startEdit(c: Campaign) {
    setEditingTag(c.tag);
    setName(c.name);
    setTag(c.tag);
    setTagEdited(true);
    setPillar(c.pillar);
    setTone(c.tone);
    const prefs = (c as Campaign & { preferred_pipelines?: (keyof typeof pipelineInfo)[] }).preferred_pipelines;
    setPipelines(prefs?.length ? prefs : ["TYPE_B_MOTION_DONASI"]);
    if (c.phases && c.phases.length > 0) {
      setMode("phased");
      setPhaseName(c.phases[0].name);
      setPhaseStart(c.phases[0].start ?? "");
      setPhaseEnd(c.phases[0].end);
      setHardDeadline(Boolean(c.phases[0].hard_deadline));
    } else {
      setMode("cadence");
      setPerWeekMin(c.cadence?.per_week[0] ?? 1);
      setPerWeekMax(c.cadence?.per_week[1] ?? 2);
    }
    setIncludeTiers(Boolean(c.tiers?.length));
    setMsg(null);
  }

  function cancelEdit() {
    setEditingTag(null);
    setName("");
    setTag("");
    setTagEdited(false);
    setTone("Hangat, mengajak tanpa memaksa");
    setMsg(null);
  }

  function togglePipe(p: keyof typeof pipelineInfo) {
    setPipelines((prev) => (prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const payload = {
      tag: (tag || slugify(name)).trim(),
      name: name.trim(),
      pillar,
      preferred_pipelines: pipelines,
      tone: tone.trim(),
      ...(mode === "phased"
        ? {
            phases: [
              {
                name: phaseName.trim() || "Penggalangan",
                ...(phaseStart && { start: phaseStart }),
                end: phaseEnd,
                hard_deadline: hardDeadline,
              },
            ],
          }
        : {
            cadence: { per_week: [perWeekMin, Math.max(perWeekMin, perWeekMax)] as [number, number] },
          }),
      ...(pillar === "fundraising" && includeTiers ? { tiers: DEFAULT_TIERS } : {}),
    };

    try {
      const isEdit = editingTag !== null;
      const res = await fetch("/api/campaigns", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setMsg({ ok: false, text: json.error ?? "Gagal menyimpan kampanye." });
        return;
      }
      setList((prev) =>
        isEdit ? prev.map((x) => (x.tag === json.campaign.tag ? json.campaign : x)) : [...prev, json.campaign],
      );
      setEditingTag(null);
      setName("");
      setTag("");
      setTagEdited(false);
      setMsg({
        ok: true,
        text: isEdit
          ? `Perubahan pada kampanye "${json.campaign.name}" tersimpan.`
          : `Kampanye "${json.campaign.name}" tersimpan dan langsung terhubung ke Dashboard, Kalender Planner, & Dropdown Editor.`,
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove(targetTag: string) {
    const res = await fetch(`/api/campaigns?tag=${encodeURIComponent(targetTag)}`, { method: "DELETE" });
    if (res.ok) {
      setList((prev) => prev.filter((c) => c.tag !== targetTag));
      router.refresh();
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <form onSubmit={submit} className="relative grid gap-5 self-start overflow-hidden rounded-2xl bg-card p-6 ring-1 ring-gold/35">
        {busy && (
          <div className="absolute inset-x-0 top-0 h-1 overflow-hidden bg-gold/15" aria-hidden>
            <div className="animate-shimmer-bar h-full w-2/5 rounded-full bg-gradient-to-r from-gold/40 via-amber to-primary" />
          </div>
        )}
        <div className="border-t border-dotted border-gold pt-3">
          <h2 className="text-lg font-bold text-navy">{editingTag ? "Edit kampanye" : "Buat kampanye baru"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Kampanye yang dibuat di sini otomatis tampil di Dashboard dan menjadi penanda tanggal di Kalender Planner.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="c-name">Nama kampanye</Label>
            <Input
              id="c-name"
              className="h-11"
              required
              placeholder="Mis. Sedekah Ramadhan"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!tagEdited && !editingTag) setTag(slugify(e.target.value));
              }}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="c-tag">Tag unik</Label>
            <Input
              id="c-tag"
              className="h-11 font-mono text-xs"
              required
              disabled={Boolean(editingTag)}
              placeholder="sedekah-ramadhan"
              value={tag}
              onChange={(e) => {
                setTagEdited(true);
                setTag(e.target.value);
              }}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="c-pillar">Pilar konten</Label>
            <select
              id="c-pillar"
              className="h-11 rounded-lg border border-input bg-background px-3 text-sm"
              value={pillar}
              onChange={(e) => setPillar(e.target.value as "fundraising" | "dakwah")}
            >
              <option value="fundraising">Penggalangan &amp; Penyaluran (40%)</option>
              <option value="dakwah">Dakwah &amp; Retensi (60%)</option>
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="c-tone">Nada / Tone</Label>
            <Input id="c-tone" className="h-11" required value={tone} onChange={(e) => setTone(e.target.value)} />
          </div>
        </div>

        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-medium">Integrasi Dashboard &amp; Kalender</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-canvas px-3 py-2 ring-1 ring-border has-checked:ring-2 has-checked:ring-primary">
              <input type="radio" name="cmode" checked={mode === "phased"} onChange={() => setMode("phased")} className="accent-primary" />
              <span className="text-sm font-medium">Kampanye berfase (Tanggal &amp; Deadline)</span>
            </label>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-canvas px-3 py-2 ring-1 ring-border has-checked:ring-2 has-checked:ring-primary">
              <input type="radio" name="cmode" checked={mode === "cadence"} onChange={() => setMode("cadence")} className="accent-primary" />
              <span className="text-sm font-medium">Ritme rutin mingguan</span>
            </label>
          </div>
        </fieldset>

        {mode === "phased" ? (
          <div className="grid gap-4 rounded-xl bg-canvas p-4 ring-1 ring-border">
            <div className="grid gap-2">
              <Label htmlFor="p-name">Nama fase</Label>
              <Input id="p-name" className="h-11" value={phaseName} onChange={(e) => setPhaseName(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="p-start">Tanggal mulai (opsional)</Label>
                <Input id="p-start" type="date" className="h-11" value={phaseStart} onChange={(e) => setPhaseStart(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="p-end">Tanggal selesai / batas</Label>
                <Input id="p-end" type="date" required className="h-11" value={phaseEnd} onChange={(e) => setPhaseEnd(e.target.value)} />
              </div>
            </div>
            <Label className="min-h-11">
              <Checkbox checked={hardDeadline} onCheckedChange={(v) => setHardDeadline(Boolean(v))} />
              Tandai sebagai batas keras (muncul ikon kunci di Kalender &amp; Hero Dashboard)
            </Label>
          </div>
        ) : (
          <div className="grid gap-4 rounded-xl bg-canvas p-4 ring-1 ring-border sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="c-min">Minimal per pekan</Label>
              <Input
                id="c-min"
                type="number"
                min={1}
                max={7}
                className="h-11"
                value={perWeekMin}
                onChange={(e) => setPerWeekMin(Number(e.target.value) || 1)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="c-max">Maksimal per pekan</Label>
              <Input
                id="c-max"
                type="number"
                min={1}
                max={7}
                className="h-11"
                value={perWeekMax}
                onChange={(e) => setPerWeekMax(Number(e.target.value) || 1)}
              />
            </div>
          </div>
        )}

        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-medium">Pipeline utama</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(pipelineInfo) as (keyof typeof pipelineInfo)[]).map((p) => (
              <Label key={p} className="min-h-11 rounded-lg bg-canvas px-3 py-2 ring-1 ring-border">
                <Checkbox checked={pipelines.includes(p)} onCheckedChange={() => togglePipe(p)} />
                <span className="text-xs font-semibold">{pipelineInfo[p].label}</span>
              </Label>
            ))}
          </div>
        </fieldset>

        {pillar === "fundraising" && (
          <Label className="min-h-11">
            <Checkbox checked={includeTiers} onCheckedChange={(v) => setIncludeTiers(Boolean(v))} />
            Sertakan paket donasi default RPI (Rp 50rb – Rp 200rb)
          </Label>
        )}

        {msg && (
          <p role="status" className={`rounded-xl px-4 py-3 text-sm ${msg.ok ? "bg-secondary text-secondary-foreground" : "bg-destructive/10 text-destructive"}`}>
            {msg.text}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" className="h-11 gap-2 px-5" disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Plus aria-hidden />}
            {busy ? "Menyimpan…" : editingTag ? "Simpan perubahan" : "Simpan & hubungkan kampanye"}
          </Button>
          {busy && (
            <span role="status" className="inline-flex items-center gap-2 text-xs font-medium text-navy">
              <Rosette className="animate-rosette-draw size-5 text-gold" strokeWidth={1.3} />
              Menghubungkan ke Dashboard &amp; Kalender…
            </span>
          )}
          {editingTag && (
            <Button type="button" variant="outline" className="h-11 gap-2 px-4" disabled={busy} onClick={cancelEdit}>
              <X aria-hidden />
              Batal edit
            </Button>
          )}
        </div>
      </form>

      <section aria-labelledby="campaign-list-heading" className="space-y-4">
        <div className="border-t border-dotted border-gold pt-3">
          <h2 id="campaign-list-heading" className="text-lg font-bold text-navy">
            Kampanye aktif ({list.length})
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Semua kampanye di bawah ini aktif di Dashboard, Planner, dan AI Plan.</p>
        </div>

        <ul className="space-y-4">
          {list.map((c) => (
            <li key={c.tag} className="card-lift animate-fade-up relative isolate overflow-hidden rounded-2xl bg-card p-5 ring-1 ring-gold/35">
              <Ornament className="absolute -top-12 -right-12 -z-10 size-36 opacity-20" />
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-muted-foreground">{c.tag}</span>
                  <h3 className="text-base font-bold text-navy">{c.name}</h3>
                </div>
                <Badge variant={c.pillar === "fundraising" ? "default" : "outline"}>
                  {c.pillar === "fundraising" ? "Penggalangan" : "Dakwah"}
                </Badge>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{c.tone}</p>

              {c.phases && c.phases.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {c.phases.map((p) => (
                    <li key={p.name} className="flex items-center gap-2 text-xs text-foreground">
                      {p.hard_deadline ? <Lock className="size-3.5 text-amber-foreground" aria-hidden /> : <CalendarDays className="size-3.5 text-primary" aria-hidden />}
                      <span className="font-semibold">{p.name}:</span>
                      <span>{p.start ? `${p.start} s.d. ${p.end}` : `s.d. ${p.end}`}</span>
                    </li>
                  ))}
                </ul>
              )}

              {c.cadence && (
                <p className="mt-3 flex items-center gap-2 text-xs text-foreground">
                  <Flag className="size-3.5 text-primary" aria-hidden />
                  Ritme rutin: {c.cadence.per_week[0]}–{c.cadence.per_week[1]}× per pekan
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                  <CheckCircle2 className="size-3.5" aria-hidden />
                  Terhubung ke Dashboard &amp; Kalender
                </span>
                <div className="flex items-center gap-1">
                  <Button type="button" variant="ghost" size="sm" className="h-9 gap-1.5" onClick={() => startEdit(c)}>
                    <Pencil className="size-3.5" aria-hidden />
                    Edit
                  </Button>
                  <Button type="button" variant="ghost" size="sm" className="h-9 gap-1.5 text-destructive hover:text-destructive" onClick={() => remove(c.tag)}>
                    <Trash2 className="size-3.5" aria-hidden />
                    Hapus
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
