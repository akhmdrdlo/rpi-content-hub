import { connection } from "next/server";
import { list, mutate, newId, now, type ContentItem } from "@/lib/store";
import { checkItem, fail, inputSchema, issuesMessage, readBody, verifiedDalil } from "./shared";

export async function GET() {
  await connection(); // file store changes at runtime; never prerender
  return Response.json({ items: await list("content-items") });
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body) return fail("Body harus berupa objek JSON.");
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) return fail(issuesMessage(parsed.error.issues), 400, { issues: parsed.error.issues });

  const stamp = now();
  const item: ContentItem = { ...parsed.data, id: newId(), created_at: stamp, updated_at: stamp };
  const problem = checkItem(item, await verifiedDalil());
  if (problem) return fail(problem);

  await mutate("content-items", (rows) => {
    rows.push(item);
  });
  return Response.json({ item }, { status: 201 });
}
