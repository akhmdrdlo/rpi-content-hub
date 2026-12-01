import { connection } from "next/server";
import { z } from "zod";
import { list, mutate, newId, now, viralVideoSchema } from "@/lib/store";
import { platformOf } from "@/components/viral/platform";

export async function GET() {
  await connection();
  return Response.json({ videos: await list("viral-videos") });
}

const bodySchema = z.object({
  url: z.url().max(500),
  account: z.string().trim().max(100).default(""),
  views: z.number().int().nonnegative().nullable().default(null),
  caption: z.string().max(5000).default(""),
  transcript: z.string().max(20000).default(""),
  notes: z.string().max(2000).default(""),
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Data referensi tidak valid.", issues: parsed.error.issues }, { status: 400 });

  const platform = platformOf(parsed.data.url);
  if (!platform) return Response.json({ error: "URL harus dari instagram.com, tiktok.com, youtube.com, atau youtu.be." }, { status: 400 });

  const video = viralVideoSchema.parse({
    ...parsed.data,
    id: newId(),
    platform,
    account: parsed.data.account.replace(/^@/, ""),
    saved_at: now(),
  });
  const added = await mutate("viral-videos", (rows) => {
    if (rows.some((r) => r.url === video.url)) return false;
    rows.push(video);
    return true;
  });
  if (!added) return Response.json({ error: "Referensi dengan URL ini sudah tersimpan." }, { status: 409 });
  return Response.json({ video }, { status: 201 });
}
