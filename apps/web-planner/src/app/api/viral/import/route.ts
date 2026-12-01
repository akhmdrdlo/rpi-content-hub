import { z } from "zod";
import { mutate, newId, now, viralVideoSchema } from "@/lib/store";
import { platformOf, platforms, type Platform } from "@/components/viral/platform";

const bodySchema = z.object({
  account: z
    .string()
    .trim()
    .transform((s) => s.replace(/^@/, ""))
    .pipe(z.string().regex(/^[A-Za-z0-9._-]{1,60}$/, "Handle akun tidak valid.")),
  platform: z.enum(platforms),
  limit: z.number().int().min(1).max(20).default(10),
});

type Item = Record<string, unknown>;
type Mapped = { url: unknown; caption: unknown; views: unknown };

// Actor ids/inputs per the apify-ultimate-scraper skill index; output field names per each actor's dataset.
const actors: Record<Platform, { id: string; input: (a: string, n: number) => object; map: (i: Item) => Mapped }> = {
  instagram: {
    id: "apify~instagram-scraper",
    input: (a, n) => ({ directUrls: [`https://www.instagram.com/${a}/`], resultsType: "posts", resultsLimit: n }),
    map: (i) => ({ url: i.url, caption: i.caption, views: i.videoPlayCount ?? i.videoViewCount }),
  },
  tiktok: {
    id: "clockworks~tiktok-scraper",
    input: (a, n) => ({ profiles: [a], resultsPerPage: n }),
    map: (i) => ({ url: i.webVideoUrl, caption: i.text, views: i.playCount }),
  },
  youtube: {
    id: "streamers~youtube-scraper",
    input: (a, n) => ({ startUrls: [{ url: `https://www.youtube.com/@${a}/shorts` }], maxResults: n, maxResultsShorts: n }),
    map: (i) => ({ url: i.url, caption: [i.title, i.text].filter(Boolean).join("\n\n"), views: i.viewCount }),
  },
};

export async function POST(request: Request) {
  const token = process.env.APIFY_TOKEN;
  if (!token) return Response.json({ error: "Impor otomatis butuh APIFY_TOKEN di apps/web-planner/.env.local." }, { status: 503 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });
  const { account, platform, limit } = parsed.data;
  const actor = actors[platform];

  let items: Item[];
  try {
    // Token goes in the header, never the URL, so it cannot leak into access logs.
    const res = await fetch(`https://api.apify.com/v2/acts/${actor.id}/run-sync-get-dataset-items?timeout=150&clean=true`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(actor.input(account, limit)),
      signal: AbortSignal.timeout(170_000),
    });
    if (!res.ok) return Response.json({ error: `Apify menolak permintaan (HTTP ${res.status}).` }, { status: 502 });
    items = await res.json();
    if (!Array.isArray(items)) throw new Error("not an array");
  } catch {
    return Response.json({ error: "Gagal menghubungi Apify. Coba lagi nanti." }, { status: 502 });
  }

  const found = items.slice(0, limit).flatMap((raw) => {
    const m = actor.map(raw);
    const url = typeof m.url === "string" ? m.url : "";
    if (platformOf(url) !== platform) return [];
    return [{ url, caption: typeof m.caption === "string" ? m.caption.slice(0, 5000) : "", views: typeof m.views === "number" ? m.views : null }];
  });

  const counts = await mutate("viral-videos", (rows) => {
    let added = 0;
    let updated = 0;
    for (const f of found) {
      const row = rows.find((r) => r.url === f.url);
      if (row) {
        // Refresh metrics only; never overwrite what the team typed.
        row.views = f.views ?? row.views;
        if (!row.caption) row.caption = f.caption;
        updated++;
      } else {
        rows.push(viralVideoSchema.parse({ id: newId(), platform, account, ...f, saved_at: now() }));
        added++;
      }
    }
    return { added, updated };
  });
  return Response.json(counts);
}
