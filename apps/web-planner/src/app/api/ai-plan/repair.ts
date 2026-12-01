// Server-side enforcement of rules.md hard rules on AI plan drafts. No Next/server-only imports, so
// scripts/check-plan-repair.mts can run it under plain node.
import { z } from "zod";
import { pipelineTypes } from "../../../lib/job-spec.ts";

export const HOOK_MAX = 120;

// Loose on purpose: the model output is repaired below instead of rejected wholesale.
export const draftItemSchema = z.object({
  publish_date: z.string(),
  title: z.string().min(1).max(200),
  campaign_tag: z.string().nullable(),
  pipeline: z.enum(pipelineTypes),
  hook_3sec: z.string(),
  script_points: z.array(z.string()),
  caption: z.string(),
  dalil_id: z.string().nullable(),
});
export type DraftItem = z.infer<typeof draftItemSchema>;

export type Phase = { start?: string; end: string };
export type RepairContext = {
  start_date?: string;
  end_date?: string;
  /** campaign tag -> allowed publishing phases; tags without phases are allowed any day. */
  phases: Record<string, Phase[] | undefined>;
  verifiedDalilIds: ReadonlySet<string>;
};
export type Dropped = { item: DraftItem; reason: string };

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const isRealDate = (s: string) => ISO.test(s) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);

function trimHook(hook: string) {
  const h = hook.trim().replace(/\s+/g, " ");
  if (h.length <= HOOK_MAX) return h;
  const cut = h.slice(0, HOOK_MAX - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 60 ? cut.lastIndexOf(" ") : cut.length).trimEnd()}…`;
}

export function repairPlan(items: DraftItem[], ctx: RepairContext): { items: DraftItem[]; dropped: Dropped[] } {
  const kept: DraftItem[] = [];
  const dropped: Dropped[] = [];
  for (const raw of items) {
    const item: DraftItem = {
      ...raw,
      title: raw.title.trim(),
      hook_3sec: trimHook(raw.hook_3sec),
      script_points: raw.script_points.map((p) => p.trim()).filter(Boolean),
      // ISO date strings compare correctly as plain strings.
      campaign_tag: raw.campaign_tag && Object.hasOwn(ctx.phases, raw.campaign_tag) ? raw.campaign_tag : null,
      dalil_id: raw.dalil_id && ctx.verifiedDalilIds.has(raw.dalil_id) ? raw.dalil_id : null,
    };
    const d = item.publish_date;
    if (!isRealDate(d)) {
      dropped.push({ item, reason: "Tanggal tidak valid" });
      continue;
    }
    if ((ctx.start_date && d < ctx.start_date) || (ctx.end_date && d > ctx.end_date)) {
      dropped.push({ item, reason: "Di luar periode" });
      continue;
    }
    const phases = item.campaign_tag ? ctx.phases[item.campaign_tag] : undefined;
    if (phases?.length && !phases.some((p) => (!p.start || p.start <= d) && d <= p.end)) {
      dropped.push({ item, reason: "Di luar jadwal kampanye (mis. batas 8 Desember)" });
      continue;
    }
    kept.push(item);
  }
  kept.sort((a, b) => a.publish_date.localeCompare(b.publish_date));
  return { items: kept, dropped };
}
