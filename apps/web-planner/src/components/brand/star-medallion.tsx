import { cn } from "@/lib/utils";

/**
 * Eight-point star ornament hanging from a thin gold string. Decorative.
 * `drop` is the string length in px; width follows `size`.
 */
export function StarMedallion({ className, size = 28, drop = 48 }: { className?: string; size?: number; drop?: number }) {
  const r = size / 2;
  const h = drop + size + 6;
  return (
    <svg
      aria-hidden
      width={size}
      height={h}
      viewBox={`${-r} 0 ${size} ${h}`}
      fill="none"
      stroke="currentColor"
      className={cn("animate-sway pointer-events-none text-gold", className)}
    >
      <line x1="0" y1="0" x2="0" y2={drop} strokeWidth="0.75" />
      <g transform={`translate(0 ${drop + r})`}>
        <rect x={-r * 0.68} y={-r * 0.68} width={r * 1.36} height={r * 1.36} fill="currentColor" stroke="none" />
        <rect x={-r * 0.68} y={-r * 0.68} width={r * 1.36} height={r * 1.36} fill="currentColor" stroke="none" transform="rotate(45)" />
        <rect x={-r * 0.42} y={-r * 0.42} width={r * 0.84} height={r * 0.84} className="stroke-white/70" strokeWidth="0.6" />
        <rect x={-r * 0.42} y={-r * 0.42} width={r * 0.84} height={r * 0.84} className="stroke-white/70" strokeWidth="0.6" transform="rotate(45)" />
        <circle r={r * 0.16} fill="currentColor" className="stroke-white/70" strokeWidth="0.6" />
      </g>
      <circle cx="0" cy={drop + size + 3} r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}
