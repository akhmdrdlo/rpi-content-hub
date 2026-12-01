import { connection } from "next/server";
import { fail, issuesMessage, readBody } from "@/app/api/content/shared";
import { campaignSchema, listCampaigns, mutateCampaigns } from "@/lib/campaigns-store";
import type { Campaign } from "@/lib/campaigns";

export async function GET() {
  await connection();
  return Response.json({ campaigns: await listCampaigns() });
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body) return fail("Body harus berupa objek JSON.");
  const parsed = campaignSchema.safeParse(body);
  if (!parsed.success) return fail(issuesMessage(parsed.error.issues), 400);

  const item = parsed.data as Campaign;
  const outcome = await mutateCampaigns((rows) => {
    if (rows.some((r) => r.tag === item.tag)) {
      return { error: `Tag kampanye "${item.tag}" sudah ada.` };
    }
    rows.push(item);
    return { campaign: item };
  });

  if ("error" in outcome && outcome.error) return fail(outcome.error, 409);
  return Response.json(outcome, { status: 201 });
}

export async function PATCH(request: Request) {
  const body = await readBody(request);
  if (!body) return fail("Body harus berupa objek JSON.");
  const parsed = campaignSchema.safeParse(body);
  if (!parsed.success) return fail(issuesMessage(parsed.error.issues), 400);

  const item = parsed.data as Campaign;
  const outcome = await mutateCampaigns((rows) => {
    const idx = rows.findIndex((r) => r.tag === item.tag);
    if (idx < 0) return { error: `Kampanye "${item.tag}" tidak ditemukan.` };
    rows[idx] = item;
    return { campaign: item };
  });

  if ("error" in outcome && outcome.error) return fail(outcome.error, 404);
  return Response.json(outcome);
}

export async function DELETE(request: Request) {
  const url = new URL(request.url);
  const tag = url.searchParams.get("tag");
  if (!tag) return fail("Parameter tag wajib diisi.");
  const removed = await mutateCampaigns((rows) => {
    const idx = rows.findIndex((r) => r.tag === tag);
    if (idx < 0) return false;
    rows.splice(idx, 1);
    return true;
  });
  return removed ? new Response(null, { status: 204 }) : fail("Kampanye tidak ditemukan.", 404);
}
