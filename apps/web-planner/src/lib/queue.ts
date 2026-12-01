import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import exA from "../../../../shared/jobs/examples/kajian-clip-example.json";
import exB from "../../../../shared/jobs/examples/alat-tulis-example.json";
import exC from "../../../../shared/jobs/examples/sirah-vector-example.json";
import exD from "../../../../shared/jobs/examples/lansia-skit-example.json";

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

function toSummary(file: string, folder: QueueJobSummary["folder"], raw: Record<string, unknown>): QueueJobSummary {
  const content = (raw.content ?? {}) as Record<string, unknown>;
  const format = (raw.format ?? {}) as Record<string, unknown>;
  return {
    file,
    folder,
    job_id: String(raw.job_id ?? file.replace(/\.json$/, "")),
    pipeline_type: String(raw.pipeline_type ?? ""),
    publish_date: String(raw.publish_date ?? ""),
    campaign_tag: raw.campaign_tag ? String(raw.campaign_tag) : undefined,
    hook_3sec: String(content.hook_3sec ?? ""),
    target_duration_sec: Number(format.target_duration_sec ?? 30),
  };
}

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
      const raw = JSON.parse(await readFile(path.join(dir, file), "utf8")) as Record<string, unknown>;
      out.push(toSummary(file, folder, raw));
    } catch {
      // skip malformed json
    }
  }
  return out;
}

const BUNDLED_EXAMPLES: QueueJobSummary[] = [
  toSummary("alat-tulis-example.json", "examples", exB as unknown as Record<string, unknown>),
  toSummary("kajian-clip-example.json", "examples", exA as unknown as Record<string, unknown>),
  toSummary("lansia-skit-example.json", "examples", exD as unknown as Record<string, unknown>),
  toSummary("sirah-vector-example.json", "examples", exC as unknown as Record<string, unknown>),
];

export async function loadQueue() {
  const [pending, completed, examples] = await Promise.all([
    readFolder("pending"),
    readFolder("completed"),
    readFolder("examples"),
  ]);
  return {
    pending,
    completed,
    examples: examples.length > 0 ? examples : BUNDLED_EXAMPLES,
  };
}
