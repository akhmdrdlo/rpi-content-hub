import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { JOB_ID_PATTERN, jobSpecSchema } from "@/lib/job-spec";

// next dev/build run with cwd = apps/web-planner.
const PENDING_DIR = path.join(process.cwd(), "..", "..", "shared", "jobs", "pending");

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body harus berupa JSON yang valid." }, { status: 400 });
  }

  const result = jobSpecSchema.safeParse(body);
  if (!result.success) {
    return Response.json({ error: "Job tidak valid.", issues: result.error.issues }, { status: 400 });
  }

  const job = result.data;
  // Schema already enforces this; re-checked here because it guards the file path.
  if (!JOB_ID_PATTERN.test(job.job_id)) {
    return Response.json({ error: "job_id tidak valid." }, { status: 400 });
  }

  const file = path.join(PENDING_DIR, `${job.job_id}.json`);
  try {
    await mkdir(PENDING_DIR, { recursive: true });
    // "wx" fails if the file exists: never overwrite a queued job.
    await writeFile(file, JSON.stringify(job, null, 2) + "\n", { flag: "wx" });
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "EEXIST") {
      return Response.json({ error: `Job ${job.job_id} sudah ada di antrean.` }, { status: 409 });
    }
    if (code === "EROFS" || code === "EACCES") {
      return Response.json(
        { error: "Server cloud bersifat read-only. Gunakan tombol 'Salin Job JSON' lalu simpan secara lokal ke shared/jobs/pending/." },
        { status: 422 },
      );
    }
    throw err;
  }

  return Response.json({ ok: true, job_id: job.job_id, path: `shared/jobs/pending/${job.job_id}.json` }, { status: 201 });
}
