"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, Search, Sparkles, Wand2 } from "lucide-react";
import type { ViralVideo } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/empty-state";
import { platformLabel, platformOf, platforms, type Platform } from "./platform";

type Analysis = { why_it_works?: string; remix_angles?: string[] };
type Video = ViralVideo & Analysis;
type RefAccount = { name: string; category: string; platform: Platform; handle: string; url: string; note: string };

export const selectClass =
  "h-11 rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

async function post(url: string, body: unknown): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { ok: res.ok, data: await res.json().catch(() => ({})) };
  } catch {
    return { ok: false, data: { error: "Koneksi terputus. Coba lagi." } };
  }
}
const errorOf = (d: Record<string, unknown>) => (typeof d.error === "string" ? d.error : "Terjadi kesalahan.");

export function ViralRadar({
  videos,
  accounts,
  campaigns,
  pipelines,
  apifyEnabled,
}: {
  videos: Video[];
  accounts: RefAccount[];
  campaigns: { tag: string; name: string }[];
  pipelines: readonly string[];
  apifyEnabled: boolean;
}) {
  const [platform, setPlatform] = useState<"" | Platform>("");
  const [account, setAccount] = useState("");
  const [sort, setSort] = useState<"date" | "views">("date");

  const accountNames = useMemo(() => [...new Set(videos.map((v) => v.account).filter(Boolean))].sort(), [videos]);
  const shown = useMemo(
    () =>
      videos
        .filter((v) => (!platform || v.platform === platform) && (!account || v.account === account))
        .toSorted((a, b) => (sort === "views" ? (b.views ?? -1) - (a.views ?? -1) : b.saved_at.localeCompare(a.saved_at))),
    [videos, platform, account, sort],
  );

  return (
    <div className="grid gap-12">
      <AutoSearchCard />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <SaveForm accountNames={[...new Set([...accountNames, ...accounts.map((a) => a.handle).filter(Boolean)])]} />
        <ReferenceAccounts accounts={accounts} apifyEnabled={apifyEnabled} />
      </div>

      <section aria-labelledby="refs-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="refs-heading" className="text-lg font-bold">
            Referensi tersimpan <span className="font-normal text-muted-foreground tabular-nums">({shown.length})</span>
          </h2>
          <div className="flex flex-wrap gap-3">
            <label className="grid gap-1 text-xs font-medium text-muted-foreground">
              Platform
              <select className={selectClass} value={platform} onChange={(e) => setPlatform(e.target.value as "" | Platform)}>
                <option value="">Semua</option>
                {platforms.map((p) => (
                  <option key={p} value={p}>
                    {platformLabel[p]}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-medium text-muted-foreground">
              Akun
              <select className={selectClass} value={account} onChange={(e) => setAccount(e.target.value)}>
                <option value="">Semua</option>
                {accountNames.map((a) => (
                  <option key={a} value={a}>
                    @{a}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-medium text-muted-foreground">
              Urutkan
              <select className={selectClass} value={sort} onChange={(e) => setSort(e.target.value as "date" | "views")}>
                <option value="date">Terbaru disimpan</option>
                <option value="views">Views terbanyak</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-6">
          {shown.length === 0 ? (
            <EmptyState
              message={
                videos.length
                  ? "Tidak ada referensi yang cocok dengan filter ini."
                  : "Belum ada referensi. Simpan satu video yang membuat tim berhenti menggulir."
              }
              action={
                <Button
                  variant="secondary"
                  className="h-11 px-5"
                  onClick={() =>
                    videos.length ? (setPlatform(""), setAccount("")) : document.getElementById("ref-url")?.focus()
                  }
                >
                  {videos.length ? "Hapus filter" : "Isi URL referensi"}
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-6 md:grid-cols-2">
              {shown.map((v) => (
                <VideoCard key={v.id} video={v} campaigns={campaigns} pipelines={pipelines} />
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function AutoSearchCard() {
  const router = useRouter();
  const [query, setQuery] = useState("Ustadz Adi Hidayat sedekah rezeki");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function runSearch(q: string) {
    if (!q.trim()) return;
    setBusy(true);
    setMsg(null);
    const { ok, data } = await post("/api/viral/search", { query: q.trim(), limit: 4 });
    setBusy(false);
    if (!ok) {
      setMsg({ ok: false, text: errorOf(data) });
      return;
    }
    const added = Number(data.added_count ?? 0);
    setMsg({
      ok: true,
      text: added > 0 ? `${added} referensi baru ditemukan dan otomatis tersimpan.` : "Semua hasil teratas sudah ada di daftar.",
    });
    if (added > 0) router.refresh();
  }

  return (
    <section className="rounded-2xl bg-card p-6 ring-1 ring-gold/35">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <h2 className="border-t border-dotted border-gold pt-3 text-base font-bold text-navy">
            Cari referensi otomatis (YouTube)
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tidak perlu cari manual satu-satu. Tulis topik atau pilih preset, sistem akan mencari video &amp; menyimpannya ke Viral Radar.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {["Ustadz Adi Hidayat sedekah", "Hanan Attaki rezeki", "Rumah Zakat anak yatim", "Lansia produktif inspiratif"].map(
            (preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setQuery(preset);
                  runSearch(preset);
                }}
                className="min-h-9 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                {preset}
              </button>
            ),
          )}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(query);
        }}
        className="mt-4 flex flex-col gap-3 sm:flex-row"
      >
        <Input
          aria-label="Kata kunci pencarian YouTube"
          className="h-11 flex-1"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Mis. kajian sedekah subuh atau penyaluran alat tulis"
        />
        <Button type="submit" className="h-11 gap-2 px-5" disabled={busy}>
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Search aria-hidden />}
          {busy ? "Mencari…" : "Cari & simpan otomatis"}
        </Button>
      </form>
      {msg && (
        <p className={`mt-3 text-sm ${msg.ok ? "text-primary" : "text-destructive"}`} role="status">
          {msg.text}
        </p>
      )}
    </section>
  );
}

function SaveForm({ accountNames }: { accountNames: string[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [url, setUrl] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const detected = platformOf(url);

  function submit(form: HTMLFormElement) {
    const f = new FormData(form);
    const views = String(f.get("views") ?? "").replace(/\D/g, "");
    startTransition(async () => {
      const { ok, data } = await post("/api/viral", {
        url,
        account: String(f.get("account") ?? ""),
        views: views ? Number(views) : null,
        caption: String(f.get("caption") ?? ""),
        transcript: String(f.get("transcript") ?? ""),
        notes: String(f.get("notes") ?? ""),
      });
      setMsg({ ok, text: ok ? "Referensi tersimpan." : errorOf(data) });
      if (ok) {
        form.reset();
        setUrl("");
        router.refresh();
      }
    });
  }

  return (
    <section aria-labelledby="save-heading" className="rounded-2xl bg-card p-6 ring-1 ring-border sm:p-8">
      <h2 id="save-heading" className="text-lg font-bold">
        Simpan referensi
      </h2>
      <form
        className="mt-6 grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          submit(e.currentTarget);
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="ref-url">URL video</Label>
          <Input
            id="ref-url"
            type="url"
            required
            className="h-11"
            placeholder="https://www.instagram.com/reel/..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            aria-invalid={url !== "" && !detected}
            aria-describedby="ref-url-hint"
          />
          <p id="ref-url-hint" className="text-xs text-muted-foreground">
            {url === ""
              ? "Instagram, TikTok, atau YouTube."
              : detected
                ? `Terdeteksi: ${platformLabel[detected]}`
                : "Hanya tautan instagram.com, tiktok.com, youtube.com, atau youtu.be."}
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="ref-account">Akun</Label>
            <Input id="ref-account" name="account" className="h-11" placeholder="rumahzakat" list="ref-accounts" maxLength={100} />
            <datalist id="ref-accounts">
              {accountNames.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="ref-views">Views (opsional)</Label>
            <Input id="ref-views" name="views" className="h-11" inputMode="numeric" placeholder="120000" />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="ref-caption">Caption (opsional)</Label>
          <Textarea id="ref-caption" name="caption" maxLength={5000} rows={3} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="ref-transcript">Transkrip (opsional)</Label>
          <Textarea id="ref-transcript" name="transcript" maxLength={20000} rows={3} placeholder="Tempel ucapan di video bila ada." />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="ref-notes">Catatan tim</Label>
          <Textarea
            id="ref-notes"
            name="notes"
            maxLength={2000}
            rows={2}
            placeholder="Apa yang terlihat di 3 detik pertama? Kenapa menarik?"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" className="h-11 px-5" disabled={pending || !detected}>
            {pending && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
            Simpan referensi
          </Button>
          <p role="status" className={msg?.ok ? "text-sm text-primary" : "text-sm text-destructive"}>
            {msg?.text}
          </p>
        </div>
      </form>
    </section>
  );
}

function ReferenceAccounts({ accounts, apifyEnabled }: { accounts: RefAccount[]; apifyEnabled: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function importFrom(a: RefAccount) {
    const key = `${a.platform}:${a.handle}`;
    setBusy(key);
    setMsg(null);
    const { ok, data } = await post("/api/viral/import", { account: a.handle, platform: a.platform, limit: 10 });
    setBusy(null);
    setMsg(ok ? `${a.name}: ${data.added} baru, ${data.updated} diperbarui.` : errorOf(data));
    if (ok) router.refresh();
  }

  return (
    <section aria-labelledby="accounts-heading" className="rounded-2xl bg-muted/70 p-6 sm:p-8">
      <h2 id="accounts-heading" className="text-lg font-bold">
        Akun rujukan
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {apifyEnabled
          ? "Impor 10 unggahan terbaru dari akun di bawah lewat Apify."
          : "Impor otomatis butuh APIFY_TOKEN di .env.local. Simpan manual tetap bisa dipakai."}
      </p>
      <ul className="mt-5 grid gap-3">
        {accounts.map((a) => {
          const key = `${a.platform}:${a.handle || a.name}`;
          return (
            <li key={key} className="rounded-xl bg-card p-4 ring-1 ring-border">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {platformLabel[a.platform]} · {a.handle ? `@${a.handle}` : "handle belum diisi"}
                  </p>
                </div>
                {a.url && (
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    aria-label={`Buka ${a.name} di ${platformLabel[a.platform]}`}
                  >
                    <ExternalLink className="size-4" aria-hidden />
                  </a>
                )}
              </div>
              {!a.handle && <p className="mt-2 text-xs text-muted-foreground">{a.note}</p>}
              {apifyEnabled && a.handle && (
                <Button variant="outline" className="mt-3 h-11 w-full" disabled={busy !== null} onClick={() => importFrom(a)}>
                  {busy === key && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
                  Impor unggahan terbaru
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      <p role="status" className="mt-4 text-sm">
        {msg}
      </p>
    </section>
  );
}

function VideoCard({
  video,
  campaigns,
  pipelines,
}: {
  video: Video;
  campaigns: { tag: string; name: string }[];
  pipelines: readonly string[];
}) {
  const router = useRouter();
  const [analysis, setAnalysis] = useState<Analysis>({});
  const [busy, setBusy] = useState<"bedah" | "remix" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [remixed, setRemixed] = useState<string | null>(null);
  const [campaign, setCampaign] = useState("");
  const [pipeline, setPipeline] = useState(pipelines[0]);

  const why = video.why_it_works || analysis.why_it_works;
  const angles = video.remix_angles?.length ? video.remix_angles : analysis.remix_angles;
  const hasBreakdown = Boolean(video.hook_text || video.hook_visual);

  async function deconstruct() {
    setBusy("bedah");
    setError(null);
    const { ok, data } = await post(`/api/viral/${video.id}/deconstruct`, {});
    setBusy(null);
    if (!ok) return setError(errorOf(data));
    setAnalysis(data.analysis as Analysis);
    router.refresh();
  }

  async function remix() {
    setBusy("remix");
    setError(null);
    const { ok, data } = await post(`/api/viral/${video.id}/remix`, { campaign_tag: campaign || null, pipeline });
    setBusy(null);
    if (!ok) return setError(errorOf(data));
    setRemixed((data.item as { title: string }).title);
  }

  return (
    <li className="flex min-w-0 flex-col rounded-2xl bg-card p-6 ring-1 ring-border">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="font-semibold text-navy">{platformLabel[video.platform]}</span>
        {video.account && <span>@{video.account}</span>}
        <span className="tabular-nums">
          {video.views !== null ? `${new Intl.NumberFormat("id-ID").format(video.views)} views` : "views tidak diketahui"}
        </span>
        <time dateTime={video.saved_at}>
          {new Date(video.saved_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
        </time>
      </div>
      <a
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 truncate text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {video.url}
      </a>
      {(video.caption || video.notes) && (
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed">{video.caption || video.notes}</p>
      )}

      {hasBreakdown && (
        <dl className="mt-5 grid gap-3 rounded-xl bg-muted/70 p-4 text-sm">
          {[
            ["Hook visual (dugaan dari teks)", video.hook_visual],
            ["Hook teks/audio", video.hook_text],
            ["Pacing", video.pacing],
            ["Kenapa berhasil", why],
          ].map(([k, v]) =>
            v ? (
              <div key={k}>
                <dt className="text-xs font-semibold text-muted-foreground">{k}</dt>
                <dd className="mt-0.5">{v}</dd>
              </div>
            ) : null,
          )}
          {angles?.length ? (
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">Sudut remix</dt>
              <dd>
                <ul className="mt-1 list-disc pl-5">
                  {angles.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>
      )}

      <div className="mt-auto grid gap-4 pt-5">
        <Button variant="outline" className="h-11" disabled={busy !== null} onClick={deconstruct}>
          {busy === "bedah" ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Sparkles aria-hidden />}
          {hasBreakdown ? "Bedah ulang hook" : "Bedah hook"}
        </Button>

        <fieldset className="grid gap-3 border-t border-border pt-4">
          <legend className="sr-only">Remix jadi ide konten</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-medium text-muted-foreground">
              Kampanye
              <select className={selectClass} value={campaign} onChange={(e) => setCampaign(e.target.value)}>
                <option value="">Tanpa kampanye (dakwah)</option>
                {campaigns.map((c) => (
                  <option key={c.tag} value={c.tag}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-medium text-muted-foreground">
              Pipeline
              <select className={selectClass} value={pipeline} onChange={(e) => setPipeline(e.target.value)}>
                {pipelines.map((p) => (
                  <option key={p} value={p}>
                    {p.replace(/^TYPE_/, "").replaceAll("_", " ").toLowerCase()}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <Button className="h-11" disabled={busy !== null} onClick={remix}>
            {busy === "remix" ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Wand2 aria-hidden />}
            Remix jadi ide
          </Button>
        </fieldset>

        <div role="status" className="text-sm">
          {error && <p className="text-destructive">{error}</p>}
          {remixed && (
            <p>
              Ide &ldquo;{remixed}&rdquo; masuk ke kolom Ide.{" "}
              <Link href="/planner" className="font-medium text-primary underline underline-offset-4">
                Buka Planner
              </Link>
            </p>
          )}
        </div>
      </div>
    </li>
  );
}
