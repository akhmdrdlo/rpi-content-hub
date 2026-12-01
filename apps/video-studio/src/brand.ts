import { getStaticFiles } from "remotion";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";

// brandkit.md section 1 + editorial ornament palette
export const C = {
  green: "#146B43",
  navy: "#1B4965",
  amber: "#F2A72B",
  surface: "#F7FAF8",
  overlay: "rgba(11, 46, 31, 0.72)",
  gold: "#B8935A",
  ivory: "#FAF8F5",
  sand: "#E8DFD0",
  tealDeep: "#0E5A40",
  tealDeeper: "#0A4431",
};

export const HEADLINE = loadJakarta("normal", { weights: ["700", "800"], subsets: ["latin"] }).fontFamily;
export const BODY = loadInter("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
export const SERIF = loadCormorant("italic", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

// rules.md section 5: no text/logo in top 15%, bottom 20%, right 15% of 1080x1920.
export const SAFE = { top: 288, bottom: 384, right: 162, left: 64 };

// getStaticFiles() lists public/ in Studio and during render; names may use "\" on Windows.
export const hasPublicFile = (path: string) =>
  getStaticFiles().some((f) => f.name.replace(/\\/g, "/") === path.replace(/^\/+/, ""));

export function parseHmsToSec(hms?: string): number | null {
  if (!hms) return null;
  const parts = hms.split(":").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return parts[0] * 3600 + parts[1] * 60 + parts[2];
}
