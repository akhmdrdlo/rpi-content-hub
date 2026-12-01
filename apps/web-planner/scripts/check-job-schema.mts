// Self-check for the job-spec zod schema. Run: npm run check:schema -w web-planner
import assert from "node:assert/strict";
import { jobSpecSchema } from "../src/lib/job-spec.ts";

const valid = {
  job_id: "RPI-20261205-001",
  status: "READY_TO_RENDER",
  publish_date: "2026-12-05",
  pipeline_type: "TYPE_B_MOTION_DONASI",
  format: { aspect_ratio: "9:16", width: 1080, height: 1920, fps: 30, target_duration_sec: 45 },
  content: { hook_3sec: "Satu pensil bisa membuka satu cita-cita." },
  syariah_verification: { dalil_id: null, verified_by_human: true, dignified_storytelling_passed: true },
};

const fails = (patch: object) => !jobSpecSchema.safeParse({ ...valid, ...patch }).success;

assert.ok(jobSpecSchema.safeParse(valid).success, "valid job should pass");
assert.ok(fails({ job_id: "../../etc/passwd" }), "path traversal job_id");
assert.ok(fails({ job_id: "RPI-2026125-001" }), "malformed job_id");
assert.ok(fails({ pipeline_type: "TYPE_Z" }), "unknown pipeline_type");
assert.ok(fails({ status: "IDEA" }), "status must be READY_TO_RENDER");
assert.ok(fails({ syariah_verification: { verified_by_human: false, dignified_storytelling_passed: true } }), "human verification");
assert.ok(fails({ syariah_verification: { verified_by_human: true, dignified_storytelling_passed: false } }), "dignified storytelling");
assert.ok(fails({ format: { ...valid.format, width: 720 } }), "width must be 1080");
assert.ok(fails({ content: undefined }), "content required");

console.log("job-spec schema: all checks passed");
