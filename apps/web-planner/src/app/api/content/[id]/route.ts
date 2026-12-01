import { mutate, now, type ContentItem } from "@/lib/store";
import { checkItem, fail, inputSchema, issuesMessage, readBody, verifiedDalil } from "../shared";

type Outcome = { item: ContentItem } | { error: string; status: number; extra?: object };

export async function PATCH(request: Request, ctx: RouteContext<"/api/content/[id]">) {
  const { id } = await ctx.params;
  const body = await readBody(request);
  if (!body) return fail("Body harus berupa objek JSON.");
  const dalil = await verifiedDalil();

  // Validate inside mutate so the check and the write see the same row.
  const out = await mutate("content-items", (rows): Outcome => {
    const i = rows.findIndex((r) => r.id === id);
    if (i < 0) return { error: "Kartu tidak ditemukan.", status: 404 };
    const cur = rows[i];

    const parsed = inputSchema.safeParse({ ...cur, ...body });
    if (!parsed.success)
      return { error: issuesMessage(parsed.error.issues), status: 400, extra: { issues: parsed.error.issues } };
    const next: ContentItem = { ...cur, ...parsed.data, updated_at: now() };

    if (cur.locked && body.locked !== false && (next.publish_date !== cur.publish_date || next.status !== cur.status))
      return { error: "Kartu ini terkunci. Buka kunci dulu sebelum mengubah tanggal atau status.", status: 409 };

    const problem = checkItem(next, dalil);
    if (problem) return { error: problem, status: 400 };

    rows[i] = next;
    return { item: next };
  });

  return "item" in out ? Response.json(out) : fail(out.error, out.status, out.extra);
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/content/[id]">) {
  const { id } = await ctx.params;
  const found = await mutate("content-items", (rows) => {
    const i = rows.findIndex((r) => r.id === id);
    if (i >= 0) rows.splice(i, 1);
    return i >= 0;
  });
  return found ? new Response(null, { status: 204 }) : fail("Kartu tidak ditemukan.", 404);
}
