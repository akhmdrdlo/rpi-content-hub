import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { z } from "zod";
import { fail, readBody } from "@/app/api/content/shared";
import { mutate, newId, now, type ViralVideo } from "@/lib/store";

const execFileAsync = promisify(execFile);

const searchSchema = z.object({
  query: z.string().trim().min(2, "Isi kata kunci pencarian minimal 2 karakter.").max(120),
  limit: z.number().int().min(1).max(8).default(4),
});

type YtEntry = {
  id?: string;
  title?: string;
  webpage_url?: string;
  channel?: string;
  uploader?: string;
  uploader_id?: string;
  view_count?: number;
  duration_string?: string;
};

async function searchViaYouTubeApi(query: string, limit: number): Promise<YtEntry[] | null> {
  const key = process.env.YOUTUBE_API_KEY?.trim();
  if (!key) return null;
  const u = new URL("https://www.googleapis.com/youtube/v3/search");
  u.searchParams.set("part", "snippet");
  u.searchParams.set("type", "video");
  u.searchParams.set("maxResults", String(limit));
  u.searchParams.set("q", query);
  u.searchParams.set("key", key);
  const res = await fetch(u, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) return null;
  const json = (await res.json()) as {
    items?: Array<{ id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string } }>;
  };
  return (json.items ?? []).map((it) => ({
    id: it.id?.videoId,
    title: it.snippet?.title,
    webpage_url: it.id?.videoId ? `https://www.youtube.com/watch?v=${it.id.videoId}` : undefined,
    channel: it.snippet?.channelTitle,
  }));
}

async function searchViaYtDlp(query: string, limit: number): Promise<YtEntry[] | null> {
  try {
    const res = await execFileAsync(
      "yt-dlp",
      ["--flat-playlist", "--dump-json", `ytsearch${limit}:${query}`],
      { timeout: 20_000, maxBuffer: 4 * 1024 * 1024 },
    );
    const items = res.stdout
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .flatMap((line) => {
        try {
          return [JSON.parse(line) as YtEntry];
        } catch {
          return [];
        }
      });
    return items.length > 0 ? items : null;
  } catch {
    return null;
  }
}

async function searchViaYouTubeHtml(query: string, limit: number): Promise<YtEntry[]> {
  const res = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, {
    headers: { "Accept-Language": "id-ID,id;q=0.9,en;q=0.8", "User-Agent": "Mozilla/5.0" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) return [];
  const html = await res.text();
  const marker = "var ytInitialData = ";
  const start = html.indexOf(marker);
  if (start < 0) return [];
  const end = html.indexOf(";</script>", start);
  if (end < 0) return [];

  try {
    const data = JSON.parse(html.slice(start + marker.length, end));
    const sections =
      data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents ?? [];
    const results: YtEntry[] = [];
    for (const sec of sections) {
      const items = sec?.itemSectionRenderer?.contents ?? [];
      for (const item of items) {
        const vr = item?.videoRenderer;
        if (!vr?.videoId) continue;
        const title = vr.title?.runs?.map((r: { text?: string }) => r.text).join("") ?? "";
        const channel = vr.ownerText?.runs?.[0]?.text ?? "";
        const viewText = String(vr.viewCountText?.simpleText ?? "").replace(/[^\d]/g, "");
        results.push({
          id: vr.videoId,
          title,
          webpage_url: `https://www.youtube.com/watch?v=${vr.videoId}`,
          channel,
          view_count: viewText ? Number(viewText) : undefined,
          duration_string: vr.lengthText?.simpleText,
        });
        if (results.length >= limit) return results;
      }
    }
    return results;
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body) return fail("Body harus berupa objek JSON.");
  const parsed = searchSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Kata kunci tidak valid.", 400);

  const { query, limit } = parsed.data;
  const found =
    (await searchViaYouTubeApi(query, limit)) ??
    (await searchViaYtDlp(query, limit)) ??
    (await searchViaYouTubeHtml(query, limit).catch(() => []));

  if (found.length === 0) {
    return fail("Tidak ada video ditemukan untuk kata kunci tersebut.", 404);
  }

  const stamp = now();
  const added = await mutate("viral-videos", (rows) => {
    const existing = new Set(rows.map((r) => r.url));
    const inserted: ViralVideo[] = [];
    for (const entry of found) {
      const url = entry.webpage_url ?? (entry.id ? `https://www.youtube.com/watch?v=${entry.id}` : "");
      if (!url || existing.has(url)) continue;
      existing.add(url);
      const account = (entry.uploader_id ?? entry.channel ?? entry.uploader ?? "").replace(/^@/, "");
      const row: ViralVideo = {
        id: newId(),
        platform: "youtube",
        account,
        url,
        views: typeof entry.view_count === "number" ? entry.view_count : null,
        caption: entry.title ?? "",
        transcript: "",
        hook_visual: "",
        hook_text: (entry.title ?? "").slice(0, 100),
        pacing: entry.duration_string ? `Durasi ${entry.duration_string}` : "",
        notes: `Ditemukan otomatis dari pencarian "${query}" (${entry.channel ?? account}).`,
        saved_at: stamp,
      };
      rows.unshift(row);
      inserted.push(row);
    }
    return inserted;
  });

  return Response.json({ ok: true, added_count: added.length, total_found: found.length, added });
}
