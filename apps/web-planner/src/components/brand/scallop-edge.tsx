import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Vertical cusped-arch edge: a column of lobes with a thin gold line. Place it
 * absolutely against a panel (`right-full` for a panel on its right, `left-full`
 * + side="left" for a panel on its left), width 18px, full height. Lobes tile
 * at a fixed size so they never stretch. Fill colour = text colour of `className`.
 */
export function ScallopEdge({ className, side = "right" }: { className?: string; side?: "left" | "right" }) {
  const id = useId();
  return (
    <svg aria-hidden height="100%" className={cn("pointer-events-none h-full w-[18px] text-teal-deep", side === "left" && "-scale-x-100", className)}>
      <defs>
        <pattern id={id} width="18" height="36" patternUnits="userSpaceOnUse">
          <path d="M18 0H12A22 22 0 0 0 12 36H18Z" fill="currentColor" />
          <path d="M12 0A22 22 0 0 0 12 36" className="stroke-gold" strokeWidth="1" fill="none" />
          <path d="M16 6A16 16 0 0 0 16 30" className="stroke-gold/50" strokeWidth="0.6" fill="none" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
