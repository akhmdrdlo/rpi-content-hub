"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, FolderSearch, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { cn } from "@/lib/utils";

export type Asset = { path: string; kind: "image" | "audio" | "video"; tags: string[]; source?: string; credit?: string };
type Unindexed = { path: string; kind: Asset["kind"] };

const fileUrl = (p: string) => `/api/assets/file?path=${encodeURIComponent(p)}`;
const chipClass = (on: boolean) =>
  cn(
    "inline-flex h-11 items-center rounded-full px-4 text-sm font-medium ring-1 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    on ? "bg-primary text-primary-foreground ring-primary" : "bg-card text-foreground ring-border hover:bg-muted",
  );

function Preview({ asset, className }: { asset: { path: string; kind: Asset["kind"]; tags?: string[] }; className?: string }) {
  const label = asset.tags?.length ? asset.tags.join(", ") : asset.path;
  if (asset.kind === "image")
    // Plain <img>: files are served by our own route, next/image optimization adds nothing here.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={fileUrl(asset.path)} alt={label} width={270} height={480} loading="lazy" className={cn("object-cover", className)} />;
  if (asset.kind === "video")
    return <video src={fileUrl(asset.path)} controls preload="metadata" aria-label={label} className={cn("bg-navy object-cover", className)} />;
  return (
    <div className={cn("flex items-end bg-secondary p-3", className)}>
      <audio src={fileUrl(asset.path)} controls preload="none" aria-label={label} className="w-full" />
    </div>
  );
}

export function AssetBrowser({ assets }: { assets: Asset[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const tags = useMemo(() => [...new Set(assets.flatMap((a) => a.tags))].sort(), [assets]);
  const q = query.trim().toLowerCase();
  const shown = assets.filter(
    (a) =>
      (!tag || a.tags.includes(tag)) &&
      (!q || [a.path, a.source ?? "", a.credit ?? "", ...a.tags].some((s) => s.toLowerCase().includes(q))),
  );

  async function copy(p: string) {
    try {
      await navigator.clipboard.writeText(p);
      setCopied(p);
      setTimeout(() => setCopied((c) => (c === p ? null : c)), 1500);
    } catch {
      window.prompt("Salin path ini:", p);
    }
  }

  return (
    <div className="grid gap-12">
      <section aria-label="Saring aset" className="grid gap-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            aria-label="Cari aset"
            placeholder="Cari nama file, tag, atau sumber"
            className="h-11 pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <ul className="flex flex-wrap gap-2" aria-label="Tag">
          <li>
            <button type="button" className={chipClass(tag === null)} aria-pressed={tag === null} onClick={() => setTag(null)}>
              Semua
            </button>
          </li>
          {tags.map((t) => (
            <li key={t}>
              <button type="button" className={chipClass(tag === t)} aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>
                {t}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="assets-heading">
        <h2 id="assets-heading" className="text-lg font-bold">
          Aset terindeks <span className="font-normal text-muted-foreground tabular-nums">({shown.length})</span>
        </h2>
        {shown.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              message="Tidak ada aset yang cocok dengan pencarian ini."
              action={
                <Button variant="secondary" className="h-11 px-5" onClick={() => (setTag(null), setQuery(""))}>
                  Tampilkan semua aset
                </Button>
              }
            />
          </div>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {shown.map((a) => (
              <li key={a.path} className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border">
                <Preview asset={a} className="aspect-[9/16] w-full" />
                <div className="flex flex-1 flex-col gap-2 p-3">
                  <p className="truncate font-mono text-xs" title={a.path}>
                    {a.path}
                  </p>
                  <p className="flex flex-wrap gap-1">
                    {a.tags.map((t) => (
                      <span key={t} className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                        {t}
                      </span>
                    ))}
                  </p>
                  {(a.source || a.credit) && (
                    <p className="text-xs leading-snug text-muted-foreground">
                      {a.source}
                      {a.source && a.credit && " · "}
                      {a.credit && `Kredit: ${a.credit}`}
                    </p>
                  )}
                  <Button variant="outline" className="mt-auto h-11" onClick={() => copy(a.path)} aria-label={`Salin path ${a.path}`}>
                    {copied === a.path ? <Check aria-hidden /> : <Copy aria-hidden />}
                    {copied === a.path ? "Tersalin" : "Salin path"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ScanPanel />
    </div>
  );
}

function ScanPanel() {
  const [files, setFiles] = useState<Unindexed[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function scan() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/assets", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFiles(data.unindexed);
    } catch {
      setError("Gagal memindai folder. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="scan-heading" className="rounded-2xl bg-muted/70 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <h2 id="scan-heading" className="text-lg font-bold">
            File baru di folder
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Cari file di video-studio/public (media, logo, bgm, sfx) yang belum punya tag, lalu masukkan ke indeks.
          </p>
        </div>
        <Button className="h-11 px-5" onClick={scan} disabled={loading}>
          {loading ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : <FolderSearch aria-hidden />}
          Pindai folder
        </Button>
      </div>
      <div role="status" className="mt-4 text-sm">
        {error && <p className="text-destructive">{error}</p>}
        {files?.length === 0 && <p>Semua file di folder sudah terindeks.</p>}
      </div>
      {files && files.length > 0 && (
        <ul className="mt-2 grid gap-4">
          {files.map((f) => (
            <AddRow key={f.path} file={f} onAdded={() => setFiles((fs) => fs?.filter((x) => x.path !== f.path) ?? null)} />
          ))}
        </ul>
      )}
    </section>
  );
}

function AddRow({ file, onAdded }: { file: Unindexed; onAdded: () => void }) {
  const router = useRouter();
  const [tags, setTags] = useState("");
  const [source, setSource] = useState("");
  const [credit, setCredit] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add() {
    setBusy(true);
    setError(null);
    const tagList = tags
      .split(",")
      .map((t) => t.trim().toLowerCase().replace(/\s+/g, "-"))
      .filter(Boolean);
    try {
      const res = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: file.path, tags: tagList, source: source || undefined, credit: credit || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(data.error ?? "Gagal menambahkan aset.");
      onAdded();
      router.refresh();
    } catch {
      setError("Koneksi terputus. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="grid gap-4 rounded-xl bg-card p-4 ring-1 ring-border sm:grid-cols-[6rem_minmax(0,1fr)]">
      <Preview asset={file} className="aspect-[9/16] w-24 rounded-lg" />
      <form
        className="grid min-w-0 gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <p className="truncate font-mono text-xs">{file.path}</p>
        <div className="grid gap-3 md:grid-cols-3">
          <Input aria-label={`Tag untuk ${file.path}`} required className="h-11" placeholder="tag-satu, tag-dua" value={tags} onChange={(e) => setTags(e.target.value)} />
          <Input aria-label={`Sumber ${file.path}`} className="h-11" placeholder="Sumber (opsional)" maxLength={300} value={source} onChange={(e) => setSource(e.target.value)} />
          <Input aria-label={`Kredit ${file.path}`} className="h-11" placeholder="Kredit (opsional)" maxLength={200} value={credit} onChange={(e) => setCredit(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="secondary" className="h-11 px-5" disabled={busy}>
            {busy && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
            Masukkan ke indeks
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      </form>
    </li>
  );
}
