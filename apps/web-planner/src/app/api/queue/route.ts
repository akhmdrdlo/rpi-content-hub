import { mkdir, rename } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { fail, readBody } from "@/app/api/content/shared";
import { JOB_ID_PATTERN } from "@/lib/job-spec";
import { loadQueue } from "@/lib/queue";

const JOBS_DIR = path.resolve(process.cwd(), "../../shared/jobs");

export async function GET() {
  await connection();
  return Response.json(await loadQueue());
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body || typeof body.job_id !== "string") return fail("job_id wajib diisi.");
  if (!JOB_ID_PATTERN.test(body.job_id)) return fail("job_id tidak valid.");

  const from = path.join(JOBS_DIR, "pending", `${body.job_id}.json`);
  const toDir = path.join(JOBS_DIR, "completed");
  const to = path.join(toDir, `${body.job_id}.json`);

  try {
    await mkdir(toDir, { recursive: true });
    await rename(from, to);
  } catch {
    return fail(`Job ${body.job_id} tidak ditemukan di folder pending.`, 404);
  }
  return Response.json({ ok: true, job_id: body.job_id });
}
