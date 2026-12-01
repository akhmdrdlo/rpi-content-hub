import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const JOBS_DIR = path.resolve(process.cwd(), "../../shared/jobs");

export type QueueJobSummary = {
  file: string;
  folder: "pending" | "completed" | "examples";
  job_id: string;
  pipeline_type: string;
  publish_date: string;
  campaign_tag?: string;
  hook_3sec: string;
  target_duration_sec: number;
};

async function readFolder(folder: "pending" | "completed" | "examples"): Promise<QueueJobSummary[]> {
  const dir = path.join(JOBS_DIR, folder);
  let files: string[];
  try {
    files = await readdir(dir);
  } catch {
    return [];
  }
  const out: QueueJobSummary[] = [];
  for (const file of files.filter((f) => f.endsWith(".json")).sort()) {
    try {
      const raw = JSON.parse(await readFile(path.join(dir, file), "utf8"));
      out.push({
        file,
        folder,
        job_id: String(raw.job_id ?? file.replace(/\.json$/, "")),
        pipeline_type: String(raw.pipeline_type ?? ""),
        publish_date: String(raw.publish_date ?? ""),
        campaign_tag: raw.campaign_tag ? String(raw.campaign_tag) : undefined,
        hook_3sec: String(raw.content?.hook_3sec ?? ""),
        target_duration_sec: Number(raw.format?.target_duration_sec ?? 30),
      });
    } catch {
      // skip malformed json
    }
  }
  return out;
}

export async function loadQueue() {
  const [pending, completed, examples] = await Promise.all([
    readFolder("pending"),
    readFolder("completed"),
    readFolder("examples"),
  ]);
  return { pending, completed, examples };
}
