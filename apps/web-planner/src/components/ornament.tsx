import { Rosette } from "@/components/brand/rosette";
import { cn } from "@/lib/utils";

/** Corner accent: line-art rosette in muted gold at low opacity. Purely decorative. */
export function Ornament({ className, hatch }: { className?: string; hatch?: boolean }) {
  return <Rosette hatch={hatch} strokeWidth={0.6} className={cn("opacity-35", className)} />;
}
