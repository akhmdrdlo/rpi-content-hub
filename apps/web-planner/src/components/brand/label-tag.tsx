import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small solid green label box ("NATIONAL DAY" style). White on primary passes AA. */
export function LabelTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center bg-primary px-2 py-1 text-[0.6875rem] leading-none font-semibold tracking-[0.12em] text-primary-foreground uppercase",
        className,
      )}
    >
      {children}
    </span>
  );
}
