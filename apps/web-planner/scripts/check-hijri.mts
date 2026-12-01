// Self-check for the Hijri momentum overlay. Run: npm run check:hijri -w web-planner
import assert from "node:assert/strict";
import { addDays, countdowns, hijriMonthDay, momentFlags, nextHijri } from "../src/lib/hijri.ts";

assert.equal(addDays("2026-12-31", 1), "2027-01-01");
assert.deepEqual(momentFlags("2026-12-04"), ["jumat"], "4 Des 2026 is a Friday");
assert.deepEqual(momentFlags("2026-12-03"), ["kamis"]);
assert.deepEqual(momentFlags("2026-12-02"), [], "Wednesday 22 Jumadilakhir: no flag");
// 13 Jumadilakhir 1448 = Monday 23 Nov 2026 (Umm al-Qura).
assert.deepEqual(hijriMonthDay("2026-11-23"), { month: 6, day: 13 });
assert.deepEqual(momentFlags("2026-11-23"), ["senin", "bidh"]);
assert.ok(momentFlags("2026-11-25").includes("bidh"), "15th is still Ayyamul Bidh");
assert.ok(!momentFlags("2026-11-26").includes("bidh"), "16th is not");

const [ramadhan, dzulhijjah] = countdowns("2026-12-01");
assert.deepEqual(ramadhan, { label: "1 Ramadhan", date: "2027-02-08", days: 69 });
assert.equal(dzulhijjah.date, "2027-05-16");
assert.deepEqual(hijriMonthDay(addDays(ramadhan.date, -1)).month, 8, "day before 1 Ramadhan is in Sya'ban");
assert.equal(nextHijri(ramadhan.date, 9, 1).days, 0, "counting on the day itself gives 0");

console.log("hijri: all checks passed");
