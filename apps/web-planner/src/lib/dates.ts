// RPI operates in WIB; "today" must not depend on the server's timezone.
const TZ = "Asia/Jakarta";

export function todayISO() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

// ISO "YYYY-MM-DD" strings parse as UTC midnight, so the difference is whole days.
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", ...opts }).format(new Date(iso));
}

const hijri = new Intl.DateTimeFormat("id-u-ca-islamic-umalqura", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function hijriParts(iso: string) {
  const parts = hijri.formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: get("day"), month: get("month"), year: get("year") };
}
