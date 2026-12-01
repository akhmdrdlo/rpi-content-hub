// Self-check for the AI plan repair rules. Run: npm run check:plan -w web-planner
import assert from "node:assert/strict";
import { repairPlan, type DraftItem, type RepairContext } from "../src/app/api/ai-plan/repair.ts";

const ctx: RepairContext = {
  start_date: "2026-12-01",
  end_date: "2026-12-20",
  phases: {
    "sedekah-alat-tulis": [{ end: "2026-12-08" }, { start: "2026-12-14", end: "2026-12-18" }],
    "dakwah-retensi": undefined,
  },
  verifiedDalilIds: new Set(["QS-OK-1"]),
};

const base: DraftItem = {
  publish_date: "2026-12-05",
  title: "Satu pensil, satu cita-cita",
  campaign_tag: "sedekah-alat-tulis",
  pipeline: "TYPE_B_MOTION_DONASI",
  hook_3sec: "Satu pensil bisa membuka satu cita-cita.",
  script_points: ["a", " ", "b "],
  caption: "…",
  dalil_id: null,
};
const run = (patch: Partial<DraftItem>) => repairPlan([{ ...base, ...patch }], ctx);
const keeps = (patch: Partial<DraftItem>) => run(patch).items.length === 1;

assert.ok(keeps({}), "valid fundraising item before 8 Des");
assert.ok(keeps({ publish_date: "2026-12-08" }), "deadline day itself is allowed");
assert.ok(!keeps({ publish_date: "2026-12-09" }), "alat tulis 9 Des is dropped");
assert.ok(!keeps({ publish_date: "2026-12-13" }), "alat tulis gap before penyaluran");
assert.ok(keeps({ publish_date: "2026-12-14" }), "penyaluran window start");
assert.ok(!keeps({ publish_date: "2026-12-19" }), "after penyaluran window");
assert.ok(keeps({ publish_date: "2026-12-10", campaign_tag: "dakwah-retensi" }), "untimed campaign any day");
assert.ok(!keeps({ publish_date: "2026-11-30", campaign_tag: "dakwah-retensi" }), "before period");
assert.ok(!keeps({ publish_date: "2026-12-21", campaign_tag: "dakwah-retensi" }), "after period");
assert.ok(!keeps({ publish_date: "2026-02-30" }), "impossible date");
assert.ok(!keeps({ publish_date: "5 Des" }), "non-ISO date");

assert.equal(run({ dalil_id: "HR-FAKE" }).items[0].dalil_id, null, "unverified dalil -> null");
assert.equal(run({ dalil_id: "QS-OK-1" }).items[0].dalil_id, "QS-OK-1", "verified dalil kept");
assert.equal(run({ campaign_tag: "toString", publish_date: "2026-12-10" }).items[0].campaign_tag, null, "unknown tag -> null");
assert.deepEqual(run({}).items[0].script_points, ["a", "b"], "blank script points removed");

const longHook = run({ hook_3sec: "kata ".repeat(60) }).items[0].hook_3sec;
assert.ok(longHook.length <= 120, `hook trimmed to 120 (got ${longHook.length})`);

const noWindow = repairPlan([{ ...base, publish_date: "2027-01-05", campaign_tag: null }], { ...ctx, start_date: undefined, end_date: undefined });
assert.equal(noWindow.items.length, 1, "commit without period skips window check only");

const sorted = repairPlan([{ ...base, publish_date: "2026-12-07" }, { ...base, publish_date: "2026-12-02" }], ctx);
assert.deepEqual(sorted.items.map((i) => i.publish_date), ["2026-12-02", "2026-12-07"], "sorted by date");

console.log("plan repair: all checks passed");
