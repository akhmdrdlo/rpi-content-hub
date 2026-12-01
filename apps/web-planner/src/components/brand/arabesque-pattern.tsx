import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Faint repeating girih tile (eight-point star joined by a lattice), drawn in
 * currentColor. Absolutely fills its positioned parent. Keep opacity at 5–10%.
 */
export function ArabesquePattern({ className, size = 48 }: { className?: string; size?: number }) {
  const id = useId();
  return (
    <svg aria-hidden className={cn("pointer-events-none absolute inset-0 size-full text-white opacity-[0.07]", className)}>
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" viewBox="0 0 48 48">
          <g fill="none" stroke="currentColor" strokeWidth="0.8">
            <rect x="14" y="14" width="20" height="20" />
            <rect x="14" y="14" width="20" height="20" transform="rotate(45 24 24)" />
            <path d="M0 0L14 14M48 0L34 14M0 48L14 34M48 48L34 34M24 0V9.9M24 48V38.1M0 24H9.9M48 24H38.1" />
            <circle cx="24" cy="24" r="4" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
