export const platforms = ["instagram", "tiktok", "youtube"] as const;
export type Platform = (typeof platforms)[number];

export const platformLabel: Record<Platform, string> = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube" };

const hosts: [Platform, string][] = [
  ["instagram", "instagram.com"],
  ["tiktok", "tiktok.com"],
  ["youtube", "youtube.com"],
  ["youtube", "youtu.be"],
];

/** Platform from the URL hostname (subdomains like www./m./vm. allowed), or null. */
export function platformOf(url: string): Platform | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const h = u.hostname.toLowerCase();
  return hosts.find(([, d]) => h === d || h.endsWith(`.${d}`))?.[0] ?? null;
}
