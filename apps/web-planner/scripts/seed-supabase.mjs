#!/usr/bin/env node
import { readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY terlebih dahulu.");
  process.exit(1);
}

const sb = createClient(url, key, { auth: { persistSession: false } });
const DATA = path.resolve(process.cwd(), "../../shared/data");
const read = (f) => JSON.parse(readFileSync(path.join(DATA, f), "utf8"));

const campaigns = read("campaigns.json").map((c) => ({
  tag: c.tag,
  name: c.name,
  pillar: c.pillar,
  tone: c.tone,
  rules: {
    ...(c.phases && { phases: c.phases }),
    ...(c.tiers && { tiers: c.tiers }),
    ...(c.cadence && { cadence: c.cadence }),
    ...(c.preferred_pipelines && { preferred_pipelines: c.preferred_pipelines }),
  },
}));
{
  const { error } = await sb.from("campaigns").upsert(campaigns, { onConflict: "tag" });
  if (error) throw error;
  console.log(`Seeded ${campaigns.length} campaigns.`);
}

const viral = read("viral-videos.json").map((v) => ({
  platform: v.platform,
  account: v.account ?? "",
  url: v.url,
  views: v.views ?? null,
  caption: v.caption ?? "",
  transcript: v.transcript ?? "",
  hook_visual: v.hook_visual ?? "",
  hook_text: v.hook_text ?? "",
  pacing: v.pacing ?? "",
  notes: v.notes ?? "",
  scraped_at: v.saved_at,
}));
{
  const { error } = await sb.from("viral_videos").upsert(viral, { onConflict: "url" });
  if (error) throw error;
  console.log(`Seeded ${viral.length} viral_videos.`);
}

const items = read("content-items.json").map((it) => ({
  title: it.title,
  campaign_tag: it.campaign_tag,
  pipeline: it.pipeline,
  status: it.status,
  publish_at: it.publish_date ? `${it.publish_date}T00:00:00Z` : null,
  locked: Boolean(it.locked),
  hook_3sec: it.hook_3sec ?? "",
  description: it.description ?? "",
  full_script: it.full_script ?? "",
  skit_format: it.skit_format ?? "",
  script: it.script_points ?? [],
  caption: it.caption ?? "",
  asset_paths: it.asset_paths ?? [],
  source_url: it.source_url ?? "",
  source_start: it.source_start ?? "",
  source_end: it.source_end ?? "",
  source_file: it.source_file ?? "",
  speaker: it.speaker ?? "",
  dalil_id: it.dalil_id ?? null,
  dalil_checked: Boolean(it.dalil_checked),
  dignified_checked: Boolean(it.dignified_checked),
  source: it.source ?? "manual",
}));
{
  const { error } = await sb.from("content_items").insert(items);
  if (error) throw error;
  console.log(`Seeded ${items.length} content_items.`);
}

const dalil = read("dalil-bank.json");
{
  const { error } = await sb.from("dalil_bank").upsert(dalil, { onConflict: "id" });
  if (error) throw error;
  console.log(`Seeded ${dalil.length} dalil_bank.`);
}
