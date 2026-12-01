import { z } from "zod";

// Mirrors shared/schemas/job-spec.schema.json (the JSON schema stays the source of truth).
const tier = z.object({ label: z.string(), amount: z.string() });

export const jobSchema = z.object({
  job_id: z.string().regex(/^RPI-\d{8}-\d{3}$/),
  status: z.literal("READY_TO_RENDER"),
  publish_date: z.string(),
  hijri_date: z.string().optional(),
  campaign_tag: z.string().optional(),
  pipeline_type: z.enum(["TYPE_A_CLIPPER", "TYPE_B_MOTION_DONASI", "TYPE_C_VECTOR_ANIM", "TYPE_D_SKITS_DOC"]),
  format: z.object({
    aspect_ratio: z.literal("9:16").optional(),
    width: z.literal(1080),
    height: z.literal(1920),
    fps: z.literal(30),
    target_duration_sec: z.number().min(5).max(180),
  }),
  source: z
    .object({
      url: z.string().optional(),
      local_file: z.string().optional(),
      captions_file: z.string().optional(),
      start: z.string().regex(/^\d{2}:\d{2}:\d{2}$/).optional(),
      end: z.string().regex(/^\d{2}:\d{2}:\d{2}$/).optional(),
      speaker: z.string().optional(),
      source_title: z.string().optional(),
    })
    .optional(),
  content: z.object({
    hook_3sec: z.string().max(120),
    headline: z.string().optional(),
    subheadline: z.string().optional(),
    script_scenes: z
      .array(
        z.object({
          scene: z.number().int().min(1),
          duration_sec: z.number().positive(),
          visual_asset: z.string(),
          motion: z.enum(["ken-burns-in", "ken-burns-out", "pan-left", "pan-right", "static"]).optional(),
          overlay_text: z.string().optional(),
          tiers: z.array(tier).optional(),
        }),
      )
      .optional(),
    cta_outro: z.object({ show_bank_info: z.boolean().optional(), urgency_badge: z.string().optional() }).optional(),
  }),
  audio: z
    .object({
      bgm_file: z.string().optional(),
      bgm_volume: z.number().min(0).max(0.2).optional(),
      voiceover_file: z.string().optional(),
    })
    .optional(),
  syariah_verification: z.object({
    dalil_id: z.string().nullable().optional(),
    verified_by_human: z.literal(true),
    dignified_storytelling_passed: z.literal(true),
  }),
  caption_final: z.string().optional(),
});

export type Job = z.infer<typeof jobSchema>;
