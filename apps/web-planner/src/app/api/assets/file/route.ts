import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { isInside, MIME, PUBLIC_DIR, resolveAssetPath } from "../_lib/asset-path";

export async function GET(request: Request) {
  const rel = new URL(request.url).searchParams.get("path") ?? "";
  const abs = resolveAssetPath(rel);
  if (!abs) return Response.json({ error: "Path aset tidak valid." }, { status: 400 });

  try {
    // realpath catches symlinks that point outside public/.
    const [real, root] = await Promise.all([realpath(abs), realpath(PUBLIC_DIR)]);
    if (!isInside(root, real) || !(await stat(real)).isFile()) throw new Error("outside");
    // shortcut: whole file in memory, no Range support; fine for photos/short clips, stream if large videos land here.
    const data = await readFile(real);
    return new Response(data, {
      headers: {
        "Content-Type": MIME[path.extname(real).toLowerCase()],
        "Content-Length": String(data.byteLength),
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return Response.json({ error: "Aset tidak ditemukan." }, { status: 404 });
  }
}
