#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

const PIPELINE_TO_COMP = {
  TYPE_A_CLIPPER: "TypeAClipper",
  TYPE_B_MOTION_DONASI: "TypeBMotionDonasi",
  TYPE_C_VECTOR_ANIM: "TypeCVectorSirah",
  TYPE_D_SKITS_DOC: "TypeDSkitsDoc",
};

const arg = process.argv[2];
if (!arg) {
  console.error("Usage: node scripts/render-job.mjs <path-to-job.json>");
  process.exit(1);
}

const jobPath = path.resolve(arg);
const job = JSON.parse(readFileSync(jobPath, "utf8"));
const comp = PIPELINE_TO_COMP[job.pipeline_type];
if (!comp) {
  console.error(`Unknown pipeline_type: ${job.pipeline_type}`);
  process.exit(1);
}
if (!job.job_id) {
  console.error("Missing job_id in job JSON");
  process.exit(1);
}

const outFile = path.join("out", `${job.job_id}.mp4`);
console.log(`Rendering ${job.job_id} (${job.pipeline_type} -> ${comp}) -> ${outFile}`);

const res = spawnSync(
  "npx",
  ["remotion", "render", "src/index.ts", comp, outFile, `--props=${jobPath}`],
  { stdio: "inherit", shell: true },
);
if (res.status !== 0) process.exit(res.status ?? 1);

console.log("\nQA check command:");
console.log(`ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,pix_fmt,r_frame_rate -of default=noprint_wrappers=1 ${outFile}`);
