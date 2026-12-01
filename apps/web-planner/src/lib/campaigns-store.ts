import "server-only";
import { readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import defaultCampaigns from "../../../../shared/data/campaigns.json";
import type { Campaign } from "./campaigns";
import { pipelineTypes } from "./job-spec";
import { getSupabaseAdmin } from "./supabase";

const FILE = path.resolve(process.cwd(), "../../shared/data/campaigns.json");

const phaseSchema = z.object({
  name: z.string().min(1),
  start: z.iso.date().optional(),
  end: z.iso.date(),
  hard_deadline: z.boolean().optional(),
});

const tierSchema = z.object({
  label: z.string().min(1),
  amount: z.string().min(1),
});

export const campaignSchema = z.object({
  tag: z.string().regex(/^[a-z0-9-]+$/, "Tag hanya boleh huruf kecil, angka, dan tanda hubung (-).").min(2),
  name: z.string().min(2, "Nama kampanye wajib diisi."),
  pillar: z.enum(["fundraising", "dakwah"]),
  preferred_pipelines: z.array(z.enum(pipelineTypes)).min(1).default(["TYPE_B_MOTION_DONASI"]),
  tone: z.string().min(2, "Isi nada / tone kampanye."),
  phases: z.array(phaseSchema).optional(),
  tiers: z.array(tierSchema).optional(),
  cadence: z
    .object({
      per_week: z.tuple([z.number().int().min(1), z.number().int().min(1)]),
      preferred_slots: z.array(z.string()).optional(),
      duration_sec: z.tuple([z.number().int().min(5), z.number().int().max(180)]).optional(),
    })
    .optional(),
});

let queue: Promise<unknown> = Promise.resolve();

export async function listCampaigns(): Promise<Campaign[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb.from("campaigns").select("*").order("created_at", { ascending: true });
    if (!error && data && data.length > 0) {
      return data.map((r) => {
        const rules = (r.rules ?? {}) as Record<string, unknown>;
        return {
          tag: String(r.tag),
          name: String(r.name),
          pillar: r.pillar as Campaign["pillar"],
          tone: String(r.tone ?? ""),
          ...(Array.isArray(rules.phases) && { phases: rules.phases as Campaign["phases"] }),
          ...(Array.isArray(rules.tiers) && { tiers: rules.tiers as Campaign["tiers"] }),
          ...(rules.cadence && typeof rules.cadence === "object" ? { cadence: rules.cadence as Campaign["cadence"] } : {}),
          ...(Array.isArray(rules.preferred_pipelines) && { preferred_pipelines: rules.preferred_pipelines }),
        } as Campaign;
      });
    }
    if (error) console.warn("[campaigns] Supabase fallback:", error.message);
  }
  try {
    const raw = JSON.parse(await readFile(FILE, "utf8"));
    return raw as Campaign[];
  } catch {
    return defaultCampaigns as Campaign[];
  }
}

export function mutateCampaigns<T>(fn: (rows: Campaign[]) => T): Promise<T> {
  const run = queue.then(async () => {
    const sb = getSupabaseAdmin();
    if (sb) {
      const rows = await listCampaigns();
      const beforeTags = new Set(rows.map((r) => r.tag));
      const res = fn(rows);
      const afterTags = new Set(rows.map((r) => r.tag));
      const deleted = [...beforeTags].filter((t) => !afterTags.has(t));
      if (deleted.length > 0) {
        const { error } = await sb.from("campaigns").delete().in("tag", deleted);
        if (error) throw new Error(`Supabase delete campaigns: ${error.message}`);
      }
      if (rows.length > 0) {
        const payload = rows.map((c) => ({
          tag: c.tag,
          name: c.name,
          pillar: c.pillar,
          tone: c.tone,
          rules: {
            ...(c.phases && { phases: c.phases }),
            ...(c.tiers && { tiers: c.tiers }),
            ...(c.cadence && { cadence: c.cadence }),
            ...("preferred_pipelines" in c && { preferred_pipelines: (c as { preferred_pipelines?: string[] }).preferred_pipelines }),
          },
        }));
        const { error } = await sb.from("campaigns").upsert(payload, { onConflict: "tag" });
        if (error) throw new Error(`Supabase upsert campaigns: ${error.message}`);
      }
      return res;
    }

    const rows = await listCampaigns();
    const res = fn(rows);
    await writeFile(`${FILE}.tmp`, JSON.stringify(rows, null, 2) + "\n");
    await rename(`${FILE}.tmp`, FILE);
    return res;
  });
  queue = run.catch(() => {});
  return run;
}
