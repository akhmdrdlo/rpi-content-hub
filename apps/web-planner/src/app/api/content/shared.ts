import "server-only";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { phaseStatus } from "@/lib/campaigns";
import { listCampaigns } from "@/lib/campaigns-store";
import { listDalil } from "@/lib/dalil-store";
import { formatDate, hijriParts } from "@/lib/dates";
import { jobSpecSchema, type JobSpec } from "@/lib/job-spec";
import { contentItemSchema, type ContentItem } from "@/lib/store";
import { ruleError } from "@/lib/workflow";

const SHARED = path.resolve(process.cwd(), "../../shared");

// The client never sets id/created_at/updated_at; unknown keys are stripped.
export const inputSchema = contentItemSchema
  .omit({ id: true, created_at: true, updated_at: true })
  .extend({ hook_3sec: z.string().max(120, "Hook 3 detik maksimal 120 karakter.").default("") });

export type DalilOption = { id: string; source: string };

/** Read at request time so a human flipping `verified` takes effect without a rebuild. */
export async function verifiedDalil(): Promise<DalilOption[]> {
  const raw = await listDalil();
  return raw.filter((d) => d.verified === true).map(({ id, source }) => ({ id, source }));
}

export function checkItem(item: ContentItem, dalil: DalilOption[]): string | null {
  if (item.dalil_id && !dalil.some((d) => d.id === item.dalil_id))
    return "Dalil ini belum terverifikasi di dalil-bank. Pilih dalil yang sudah terverifikasi atau kosongkan.";
  return ruleError(item);
}

export const fail = (error: string, status = 400, extra?: object) => Response.json({ error, ...extra }, { status });

export async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export const issuesMessage = (issues: z.core.$ZodIssue[]) =>
  issues.map((i) => (i.path.length ? `${i.path.join(".")}: ${i.message}` : i.message)).join(" · ");

async function jobFiles(dir: string) {
  try {
    return await readdir(path.join(SHARED, "jobs", dir));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

const SCENE_SEC = 5;
const TIERS_SEC = 6; // rules: tiers + bank info readable for at least 5 seconds

/** Builds a job spec from a content item. Returns the job or the zod issues. */
export async function buildJob(item: ContentItem) {
  if (!item.publish_date) return { error: "Isi tanggal tayang dulu sebelum ekspor." };
  if (item.status !== "READY_TO_RENDER") return { error: "Hanya kartu Siap render yang bisa diekspor." };

  // Next free number for this date across pending and completed, so ids never repeat.
  const prefix = `RPI-${item.publish_date.replaceAll("-", "")}-`;
  const used = [...(await jobFiles("pending")), ...(await jobFiles("completed"))]
    .filter((f) => f.startsWith(prefix))
    .map((f) => Number(f.slice(prefix.length, prefix.length + 3)) || 0);
  const next = Math.max(0, ...used) + 1;
  if (next > 999) return { error: `Nomor job untuk ${item.publish_date} sudah habis (999).` };

  const allCampaigns = await listCampaigns();
  const campaign = allCampaigns.find((c) => c.tag === item.campaign_tag);
  const isB = item.pipeline === "TYPE_B_MOTION_DONASI";
  const count = Math.max(item.script_points.length, item.asset_paths.length);
  const scenes: NonNullable<JobSpec["content"]["script_scenes"]> = Array.from({ length: count }, (_, i) => ({
    scene: i + 1,
    duration_sec: SCENE_SEC,
    visual_asset: item.asset_paths[i] ?? item.asset_paths.at(-1) ?? "",
    ...(isB && { motion: "ken-burns-in" as const }),
    ...(item.script_points[i] && { overlay_text: item.script_points[i] }),
  }));

  let cta_outro: JobSpec["content"]["cta_outro"];
  if (isB) {
    if (campaign?.tiers?.length)
      scenes.push({
        scene: scenes.length + 1,
        duration_sec: TIERS_SEC,
        visual_asset: item.asset_paths.at(-1) ?? "",
        overlay_text: "Pilih paket sedekahmu",
        tiers: campaign.tiers,
      });
    const deadline = campaign?.phases && phaseStatus(campaign.phases, item.publish_date).current;
    cta_outro = {
      show_bank_info: true,
      ...(deadline?.hard_deadline && { urgency_badge: `Terakhir ${formatDate(deadline.end, { day: "numeric", month: "long" })}` }),
    };
  }

  const total = scenes.reduce((s, x) => s + x.duration_sec, 0);
  const h = hijriParts(item.publish_date);
  const source = {
    ...(item.source_url && { url: item.source_url }),
    ...(item.source_file && { local_file: item.source_file }),
    ...(item.source_start && { start: item.source_start }),
    ...(item.source_end && { end: item.source_end }),
    ...(item.speaker && { speaker: item.speaker }),
  };
  const job = {
    job_id: `${prefix}${String(next).padStart(3, "0")}`,
    status: "READY_TO_RENDER",
    publish_date: item.publish_date,
    hijri_date: `${h.day} ${h.month} ${h.year} H`,
    ...(item.campaign_tag && { campaign_tag: item.campaign_tag }),
    pipeline_type: item.pipeline,
    format: {
      aspect_ratio: "9:16",
      width: 1080,
      height: 1920,
      fps: 30,
      target_duration_sec: Math.min(180, Math.max(campaign?.cadence?.duration_sec?.[0] ?? 15, total)),
    },
    ...(Object.keys(source).length > 0 && { source }),
    content: {
      hook_3sec: item.hook_3sec,
      ...(scenes.length && { script_scenes: scenes }),
      ...(cta_outro && { cta_outro }),
    },
    syariah_verification: {
      dalil_id: item.dalil_id,
      verified_by_human: item.dalil_checked,
      dignified_storytelling_passed: item.dignified_checked,
    },
    ...(item.caption && { caption_final: item.caption }),
  };
  const parsed = jobSpecSchema.safeParse(job);
  return parsed.success ? { job: parsed.data } : { error: "Job belum valid.", issues: parsed.error.issues, job };
}
