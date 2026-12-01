import { z } from "zod";

// Mirrors shared/schemas/job-spec.schema.json. Keep both in sync.
export const JOB_ID_PATTERN = /^RPI-\d{8}-\d{3}$/;
const hms = /^\d{2}:\d{2}:\d{2}$/;

export const pipelineTypes = [
  "TYPE_A_CLIPPER",
  "TYPE_B_MOTION_DONASI",
  "TYPE_C_VECTOR_ANIM",
  "TYPE_D_SKITS_DOC",
] as const;

const tier = z.looseObject({ label: z.string(), amount: z.string() });

export const jobSpecSchema = z.looseObject({
  job_id: z.string().regex(JOB_ID_PATTERN),
  status: z.literal("READY_TO_RENDER"),
  publish_date: z.iso.date(),
  hijri_date: z.string().optional(),
  campaign_tag: z.string().optional(),
  pipeline_type: z.enum(pipelineTypes),
  format: z.looseObject({
    aspect_ratio: z.literal("9:16").optional(),
    width: z.literal(1080),
    height: z.literal(1920),
    fps: z.literal(30),
    target_duration_sec: z.number().min(5).max(180),
  }),
  source: z
    .looseObject({
      url: z.string().optional(),
      local_file: z.string().optional(),
      captions_file: z.string().optional(),
      start: z.string().regex(hms).optional(),
      end: z.string().regex(hms).optional(),
      speaker: z.string().optional(),
      source_title: z.string().optional(),
    })
    .optional(),
  content: z.looseObject({
    hook_3sec: z.string().max(120),
    headline: z.string().optional(),
    subheadline: z.string().optional(),
    script_scenes: z
      .array(
        z.looseObject({
          scene: z.int().min(1),
          duration_sec: z.number().gt(0),
          visual_asset: z.string(),
          motion: z
            .enum(["ken-burns-in", "ken-burns-out", "pan-left", "pan-right", "static"])
            .optional(),
          overlay_text: z.string().optional(),
          tiers: z.array(tier).optional(),
        }),
      )
      .optional(),
    cta_outro: z
      .looseObject({
        show_bank_info: z.boolean().optional(),
        urgency_badge: z.string().optional(),
      })
      .optional(),
  }),
  audio: z
    .looseObject({
      bgm_file: z.string().optional(),
      bgm_volume: z.number().min(0).max(0.2).optional(),
      voiceover_file: z.string().optional(),
    })
    .optional(),
  syariah_verification: z.looseObject({
    dalil_id: z.string().nullable().optional(),
    verified_by_human: z.literal(true),
    dignified_storytelling_passed: z.literal(true),
  }),
  caption_final: z.string().optional(),
});

export type JobSpec = z.infer<typeof jobSpecSchema>;
