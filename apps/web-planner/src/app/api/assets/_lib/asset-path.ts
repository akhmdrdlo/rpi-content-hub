// Pure path helpers (no "server-only") so scripts/check-asset-path.mts can import them under plain node.
import path from "node:path";

// next dev/build run with cwd = apps/web-planner.
export const PUBLIC_DIR = path.resolve(process.cwd(), "..", "video-studio", "public");
export const ASSET_FOLDERS = ["media", "logo", "bgm", "sfx"];

// No .svg: it can carry script and would be served from our origin.
export const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
};

export type AssetKind = "image" | "audio" | "video";
export const kindOf = (p: string) => MIME[path.extname(p).toLowerCase()]?.split("/")[0] as AssetKind | undefined;

export function isInside(root: string, abs: string) {
  const rel = path.relative(root, abs);
  return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
}

/** Absolute path for a public-relative asset path like "media/x.jpg", or null if it is not allowed. */
export function resolveAssetPath(rel: string, root = PUBLIC_DIR): string | null {
  if (!rel || rel.length > 300 || /[\0\\:]/.test(rel) || rel.startsWith("/")) return null;
  if (!kindOf(rel)) return null;
  const abs = path.resolve(root, rel);
  if (!isInside(root, abs)) return null;
  if (!ASSET_FOLDERS.includes(path.relative(root, abs).split(path.sep)[0])) return null;
  return abs;
}
