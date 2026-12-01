import { connection } from "next/server";
import { list } from "@/lib/store";
import { buildJob, fail, issuesMessage } from "../../shared";

/** Builds the job spec for a card (next free job number included). The client copies it or POSTs it to /api/export-job. */
export async function GET(_request: Request, ctx: RouteContext<"/api/content/[id]/job">) {
  await connection();
  const { id } = await ctx.params;
  const item = (await list("content-items")).find((r) => r.id === id);
  if (!item) return fail("Kartu tidak ditemukan.", 404);

  const out = await buildJob(item);
  if ("job" in out && out.job && !("error" in out)) return Response.json({ job: out.job });
  const detail = "issues" in out && out.issues ? `${out.error} ${issuesMessage(out.issues)}` : out.error;
  return fail(detail ?? "Job belum valid.", 400, "issues" in out ? { issues: out.issues } : undefined);
}
