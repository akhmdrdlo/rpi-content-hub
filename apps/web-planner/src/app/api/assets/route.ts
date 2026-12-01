import { stat } from "node:fs/promises";
import { connection } from "next/server";
import { z } from "zod";
import { mutateIndex, scanUnindexed, tagSchema } from "./_lib/asset-index";
import { kindOf, resolveAssetPath } from "./_lib/asset-path";

/** Files on disk that are not in asset-index.json yet ("Pindai folder"). */
export async function GET() {
  await connection();
  return Response.json({ unindexed: await scanUnindexed() });
}

const bodySchema = z.object({
  path: z.string().max(300),
  tags: z.array(tagSchema).min(1, "Isi minimal satu tag.").max(12),
  source: z.string().trim().max(300).optional(),
  credit: z.string().trim().max(200).optional(),
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });

  const { path: rel, tags, source, credit } = parsed.data;
  const abs = resolveAssetPath(rel);
  const exists = abs && (await stat(abs).then((s) => s.isFile(), () => false));
  if (!exists) return Response.json({ error: "File tidak ada di folder public video-studio." }, { status: 400 });

  const asset = { path: rel, kind: kindOf(rel)!, tags: [...new Set(tags)], ...(source && { source }), ...(credit && { credit }) };
  const added = await mutateIndex((rows) => {
    if (rows.some((r) => r.path === rel)) return false;
    rows.push(asset);
    return true;
  });
  if (!added) return Response.json({ error: "Aset ini sudah ada di indeks." }, { status: 409 });
  return Response.json({ asset }, { status: 201 });
}
