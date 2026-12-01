import { cn } from "@/lib/utils";

const G = 120; // ground line

const block = (x: number, w: number, h: number) => `M${x} ${G}V${G - h}H${x + w}V${G}Z`;
const dome = (cx: number, w: number, base: number, h: number) => {
  const r = w / 2;
  const y = G - base;
  return `${block(cx - r, w, base)}M${cx - r} ${y}C${cx - r} ${y - h * 0.7} ${cx - r * 0.2} ${y - h * 0.8} ${cx} ${y - h}C${cx + r * 0.2} ${y - h * 0.8} ${cx + r} ${y - h * 0.7} ${cx + r} ${y}Z${block(cx - 0.6, 1.2, base + h + 6)}`;
};
const minaret = (x: number, h: number) =>
  `${block(x - 3, 6, h)}${block(x - 4.5, 9, h * 0.62)}M${x - 3} ${G - h}L${x} ${G - h - 12}L${x + 3} ${G - h}Z`;

const SKYLINE = [
  block(0, 1200, 8),
  block(20, 70, 26),
  minaret(120, 70),
  dome(175, 60, 30, 34),
  block(215, 90, 22),
  block(330, 50, 34),
  minaret(410, 88),
  dome(480, 110, 36, 54),
  dome(420, 40, 28, 20),
  dome(540, 40, 28, 20),
  minaret(560, 88),
  block(590, 110, 20),
  block(720, 46, 40),
  dome(800, 56, 26, 30),
  minaret(850, 64),
  block(880, 80, 28),
  dome(1000, 80, 30, 40),
  minaret(1055, 76),
  block(1080, 120, 24),
].join("");

/** Low-detail mosque and city silhouette in soft sand. Decorative; crops at the sides. */
export function MosqueSkyline({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 120"
      preserveAspectRatio="xMidYMax slice"
      className={cn("pointer-events-none h-24 w-full text-sand", className)}
    >
      <path d={SKYLINE} fill="currentColor" />
    </svg>
  );
}
