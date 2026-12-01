import { useId } from "react";
import { cn } from "@/lib/utils";
import { HatchFill } from "./hatch-fill";

// Rings of outlined petals: [inner radius, outer radius, half-width, count, rotation offset].
const RINGS: [number, number, number, number, number][] = [
  [58, 96, 15, 16, 11.25],
  [36, 70, 13, 8, 0],
  [14, 40, 8, 8, 22.5],
];

const petal = (r1: number, r2: number, w: number) => {
  const m = (r1 + r2) / 2;
  return `M0 ${-r1}C${w} ${-m} ${w * 0.6} ${-r2 + 4} 0 ${-r2}C${-w * 0.6} ${-r2 + 4} ${-w} ${-m} 0 ${-r1}Z`;
};

/**
 * Eight-fold Islamic rosette in line art (gold-foil leaflet style). Decorative.
 * `hatch` fills the petals with a fine line texture; `medallion` adds a solid disc
 * behind it (pass the disc colour via `discClassName`, e.g. "fill-teal-deep").
 */
export function Rosette({
  className,
  strokeWidth = 0.8,
  hatch = false,
  medallion = false,
  discClassName = "fill-teal-deep",
}: {
  className?: string;
  strokeWidth?: number;
  hatch?: boolean;
  medallion?: boolean;
  discClassName?: string;
}) {
  const id = useId();
  const fill = hatch ? `url(#${id})` : "none";

  return (
    <svg
      aria-hidden
      viewBox="-100 -100 200 200"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={cn("pointer-events-none text-gold", className)}
    >
      {hatch && (
        <defs>
          <HatchFill id={id} />
        </defs>
      )}
      {medallion && <circle r="99" className={discClassName} stroke="none" />}
      <circle r="98" />
      <circle r="94" strokeDasharray="0.6 2.4" strokeLinecap="round" />
      {RINGS.map(([r1, r2, w, n, off]) => {
        const d = petal(r1, r2, w);
        return Array.from({ length: n }, (_, i) => (
          <path key={`${r1}-${i}`} d={d} fill={r1 === 36 ? fill : "none"} transform={`rotate(${off + (360 / n) * i})`} />
        ));
      })}
      {/* Khatam: two interlaced squares */}
      <rect x="-30" y="-30" width="60" height="60" />
      <rect x="-30" y="-30" width="60" height="60" transform="rotate(45)" />
      <circle r="12" fill={fill} />
      <circle r="5" />
    </svg>
  );
}
