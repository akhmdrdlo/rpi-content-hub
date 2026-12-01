import { connection } from "next/server";
import { fail, issuesMessage, readBody } from "@/app/api/content/shared";
import { dalilEntrySchema, listDalil, mutateDalil } from "@/lib/dalil-store";

export type { DalilEntry } from "@/lib/dalil-store";

export async function GET() {
  await connection();
  return Response.json({ entries: await listDalil() });
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body) return fail("Body harus berupa objek JSON.");
  const parsed = dalilEntrySchema.safeParse({
    ...body,
    verified: false,
    verified_by: null,
  });
  if (!parsed.success) return fail(issuesMessage(parsed.error.issues), 400);

  const outcome = await mutateDalil((rows) => {
    if (rows.some((r) => r.id === parsed.data.id)) {
      return { error: `ID dalil "${parsed.data.id}" sudah ada.` };
    }
    rows.push(parsed.data);
    return { entry: parsed.data };
  });

  if ("error" in outcome && outcome.error) return fail(outcome.error, 409);
  return Response.json(outcome, { status: 201 });
}

export async function PATCH(request: Request) {
  const body = await readBody(request);
  if (!body || typeof body.id !== "string") return fail("ID dalil wajib diisi.");

  const verified = Boolean(body.verified);
  const reviewer = typeof body.verified_by === "string" ? body.verified_by.trim() : "";
  if (verified && !reviewer) {
    return fail("Isi nama ustadz / pemeriksa sebelum menandai terverifikasi.");
  }

  const outcome = await mutateDalil((rows) => {
    const idx = rows.findIndex((r) => r.id === body.id);
    if (idx < 0) return { error: "Dalil tidak ditemukan." };
    rows[idx] = {
      ...rows[idx],
      verified,
      verified_by: verified ? reviewer : null,
    };
    return { entry: rows[idx] };
  });

  if ("error" in outcome && outcome.error) return fail(outcome.error, 404);
  return Response.json(outcome);
}
