import "server-only";
import { readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import defaultContentItems from "../../../../shared/data/content-items.json";
import defaultViralVideos from "../../../../shared/data/viral-videos.json";
import { pipelineTypes } from "./job-spec";
import { getSupabaseAdmin } from "./supabase";

const DATA_DIR = path.resolve(process.cwd(), "../../shared/data");

export const statuses = ["IDEA", "SCRIPTING", "PRODUCTION", "REVIEW", "READY_TO_RENDER", "SCHEDULED", "PUBLISHED"] as const;

export const contentItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  campaign_tag: z.string().nullable().default(null),
  pipeline: z.enum(pipelineTypes),
  status: z.enum(statuses).default("IDEA"),
  publish_date: z.iso.date().nullable().default(null),
  locked: z.boolean().default(false),
  hook_3sec: z.string().default(""),
  description: z.string().default(""),
  full_script: z.string().default(""),
  skit_format: z.enum(["solo_presenter", "solo_relatable", "doc_story", ""]).default(""),
  script_points: z.array(z.string()).default([]),
  caption: z.string().default(""),
  reference_video_id: z.string().nullable().default(null),
  asset_paths: z.array(z.string()).default([]),
  source_url: z.string().default(""),
  source_start: z.string().regex(/^(\d{2}:\d{2}:\d{2})?$/, "Format waktu hh:mm:ss.").default(""),
  source_end: z.string().regex(/^(\d{2}:\d{2}:\d{2})?$/, "Format waktu hh:mm:ss.").default(""),
  source_file: z.string().default(""),
  speaker: z.string().default(""),
  dalil_id: z.string().nullable().default(null),
  dalil_checked: z.boolean().default(false),
  dignified_checked: z.boolean().default(false),
  source: z.enum(["manual", "ai", "remix"]).default("manual"),
  created_at: z.string(),
  updated_at: z.string(),
});
export type ContentItem = z.infer<typeof contentItemSchema>;

export const viralVideoSchema = z.object({
  id: z.string(),
  platform: z.enum(["instagram", "tiktok", "youtube"]),
  account: z.string().default(""),
  url: z.url(),
  views: z.number().nullable().default(null),
  caption: z.string().default(""),
  transcript: z.string().default(""),
  hook_visual: z.string().default(""),
  hook_text: z.string().default(""),
  pacing: z.string().default(""),
  notes: z.string().default(""),
  saved_at: z.string(),
});
export type ViralVideo = z.infer<typeof viralVideoSchema>;

const collections = {
  "content-items": contentItemSchema,
  "viral-videos": viralVideoSchema,
} as const;
type Name = keyof typeof collections;
type Row<N extends Name> = z.infer<(typeof collections)[N]>;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function rowFromContentSql(r: Record<string, unknown>): ContentItem {
  return contentItemSchema.parse({
    id: r.id,
    title: r.title,
    campaign_tag: r.campaign_tag ?? null,
    pipeline: r.pipeline,
    status: r.status,
    publish_date: typeof r.publish_at === "string" ? r.publish_at.slice(0, 10) : null,
    locked: Boolean(r.locked),
    hook_3sec: r.hook_3sec ?? "",
    description: r.description ?? "",
    full_script: r.full_script ?? "",
    skit_format: r.skit_format ?? "",
    script_points: Array.isArray(r.script) ? r.script : [],
    caption: r.caption ?? "",
    reference_video_id: r.reference_video_id ?? null,
    asset_paths: Array.isArray(r.asset_paths) ? r.asset_paths : [],
    source_url: r.source_url ?? "",
    source_start: r.source_start ?? "",
    source_end: r.source_end ?? "",
    source_file: r.source_file ?? "",
    speaker: r.speaker ?? "",
    dalil_id: r.dalil_id ?? null,
    dalil_checked: Boolean(r.dalil_checked),
    dignified_checked: Boolean(r.dignified_checked),
    source: r.source ?? "manual",
    created_at: r.created_at,
    updated_at: r.updated_at,
  });
}

function contentSqlFromRow(r: ContentItem) {
  return {
    id: UUID_RE.test(r.id) ? r.id : crypto.randomUUID(),
    title: r.title,
    campaign_tag: r.campaign_tag,
    pipeline: r.pipeline,
    status: r.status,
    publish_at: r.publish_date ? `${r.publish_date}T00:00:00Z` : null,
    locked: r.locked,
    hook_3sec: r.hook_3sec,
    description: r.description,
    full_script: r.full_script,
    skit_format: r.skit_format,
    script: r.script_points,
    caption: r.caption,
    reference_video_id: r.reference_video_id && UUID_RE.test(r.reference_video_id) ? r.reference_video_id : null,
    asset_paths: r.asset_paths,
    source_url: r.source_url,
    source_start: r.source_start,
    source_end: r.source_end,
    source_file: r.source_file,
    speaker: r.speaker,
    dalil_id: r.dalil_id,
    dalil_checked: r.dalil_checked,
    dignified_checked: r.dignified_checked,
    source: r.source,
    created_at: r.created_at,
    updated_at: r.updated_at,
  };
}

function rowFromViralSql(r: Record<string, unknown>): ViralVideo {
  return viralVideoSchema.parse({
    id: r.id,
    platform: r.platform,
    account: r.account ?? "",
    url: r.url,
    views: typeof r.views === "number" ? r.views : null,
    caption: r.caption ?? "",
    transcript: r.transcript ?? "",
    hook_visual: r.hook_visual ?? "",
    hook_text: r.hook_text ?? "",
    pacing: r.pacing ?? "",
    notes: r.notes ?? "",
    saved_at: r.scraped_at,
  });
}

function viralSqlFromRow(r: ViralVideo) {
  return {
    id: UUID_RE.test(r.id) ? r.id : crypto.randomUUID(),
    platform: r.platform,
    account: r.account,
    url: r.url,
    views: r.views,
    caption: r.caption,
    transcript: r.transcript,
    hook_visual: r.hook_visual,
    hook_text: r.hook_text,
    pacing: r.pacing,
    notes: r.notes,
    scraped_at: r.saved_at,
  };
}

let queue: Promise<unknown> = Promise.resolve();

export async function list<N extends Name>(name: N): Promise<Row<N>[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const table = name === "content-items" ? "content_items" : "viral_videos";
    const { data, error } = await sb.from(table).select("*");
    if (!error) {
      const rows = (data ?? []).map((r) =>
        name === "content-items" ? rowFromContentSql(r) : rowFromViralSql(r),
      );
      return rows as Row<N>[];
    }
    console.warn(`[store] Supabase ${table} fallback:`, error.message);
  }
  try {
    const raw = JSON.parse(await readFile(path.join(DATA_DIR, `${name}.json`), "utf8"));
    return z.array(collections[name]).parse(raw) as Row<N>[];
  } catch {
    const bundled = name === "content-items" ? defaultContentItems : defaultViralVideos;
    return z.array(collections[name]).parse(bundled) as Row<N>[];
  }
}

export function mutate<N extends Name, T>(name: N, fn: (rows: Row<N>[]) => T): Promise<T> {
  const run = queue.then(async () => {
    const sb = getSupabaseAdmin();
    if (sb) {
      const table = name === "content-items" ? "content_items" : "viral_videos";
      const rows = await list(name);
      const beforeIds = new Set(rows.map((r) => r.id));
      const result = fn(rows);
      const afterIds = new Set(rows.map((r) => r.id));

      const deleted = [...beforeIds].filter((id) => !afterIds.has(id));
      if (deleted.length > 0) {
        const { error } = await sb.from(table).delete().in("id", deleted);
        if (error) throw new Error(`Supabase delete ${table}: ${error.message}`);
      }
      if (rows.length > 0) {
        const payload = rows.map((r) =>
          name === "content-items" ? contentSqlFromRow(r as ContentItem) : viralSqlFromRow(r as ViralVideo),
        );
        const { error } = await sb.from(table).upsert(payload, { onConflict: "id" });
        if (error) throw new Error(`Supabase upsert ${table}: ${error.message}`);
      }
      return result;
    }

    const rows = await list(name);
    const result = fn(rows);
    const file = path.join(DATA_DIR, `${name}.json`);
    await writeFile(`${file}.tmp`, JSON.stringify(rows, null, 2) + "\n");
    await rename(`${file}.tmp`, file);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

export const newId = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
