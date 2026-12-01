// Hijri momentum overlay. Pure functions on ISO "YYYY-MM-DD" strings (read as UTC midnight).
// No "@/" imports: scripts/check-hijri.mts loads this file directly with node.

const md = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric", day: "numeric", timeZone: "UTC" });

export function hijriMonthDay(iso: string) {
  const parts = md.formatToParts(new Date(iso));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { month: get("month"), day: get("day") };
}

export const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * 86_400_000).toISOString().slice(0, 10);

export type MomentFlag = "jumat" | "senin" | "kamis" | "bidh";

export const momentLabels: Record<MomentFlag, { short: string; long: string }> = {
  jumat: { short: "Jumat Berkah", long: "Jumat Berkah: momentum Sedekah Jumat" },
  senin: { short: "Puasa Senin", long: "Senin: puasa sunnah" },
  kamis: { short: "Puasa Kamis", long: "Kamis: puasa sunnah" },
  bidh: { short: "Ayyamul Bidh", long: "Ayyamul Bidh: puasa 13–15 tiap bulan Hijriah" },
};

export function momentFlags(iso: string): MomentFlag[] {
  const dow = new Date(iso).getUTCDay();
  const { day } = hijriMonthDay(iso);
  const flags: MomentFlag[] = [];
  if (dow === 1) flags.push("senin");
  if (dow === 4) flags.push("kamis");
  if (dow === 5) flags.push("jumat");
  if (day >= 13 && day <= 15) flags.push("bidh");
  return flags;
}

/** First date on or after `from` that falls on Hijri month/day. A Hijri year is ~354 days, so 400 always finds it. */
export function nextHijri(from: string, month: number, day: number) {
  for (let i = 0; i <= 400; i++) {
    const iso = addDays(from, i);
    const h = hijriMonthDay(iso);
    if (h.month === month && h.day === day) return { date: iso, days: i };
  }
  throw new Error(`Hijri ${day}/${month} not found within 400 days of ${from}`);
}

export function countdowns(today: string) {
  return [
    { label: "1 Ramadhan", ...nextHijri(today, 9, 1) },
    { label: "10 Dzulhijjah (Iduladha)", ...nextHijri(today, 12, 10) },
  ];
}
