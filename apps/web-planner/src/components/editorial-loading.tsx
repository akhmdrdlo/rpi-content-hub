import { Rosette } from "@/components/brand/rosette";
import { cn } from "@/lib/utils";

/**
 * Editorial loading state: gold-foil drawing rosette + sliding amber progress hairline
 * + soft structural skeleton lines. Replaces plain empty Suspense boxes.
 */
export function EditorialLoading({
  label = "Memuat data…",
  variant = "grid",
  className,
}: {
  label?: string;
  variant?: "grid" | "board" | "hero";
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "relative isolate overflow-hidden rounded-2xl bg-card p-6 ring-1 ring-gold/35 sm:p-8",
        className,
      )}
    >
      {/* Top sliding gold-amber progress hairline */}
      <div className="absolute inset-x-0 top-0 h-1 overflow-hidden bg-gold/15" aria-hidden>
        <div className="animate-shimmer-bar h-full w-2/5 rounded-full bg-gradient-to-r from-gold/40 via-amber to-primary" />
      </div>

      <div className="flex flex-wrap items-center gap-4 border-b border-dotted border-gold/70 pb-5">
        <div className="relative grid size-14 shrink-0 place-items-center rounded-full bg-teal-deep/10 ring-1 ring-gold/40">
          <Rosette className="animate-rosette-draw size-11 text-gold" strokeWidth={1.1} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-heading text-base font-bold text-navy">{label}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Menyiapkan data Rumah Pelopor Indonesia…
          </p>
        </div>
      </div>

      {variant === "board" ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((col) => (
            <div key={col} className="space-y-3 rounded-xl bg-canvas p-4 ring-1 ring-border/70">
              <div className="h-3.5 w-24 rounded-full bg-muted" />
              <div className="h-20 rounded-lg bg-card ring-1 ring-border/60" />
              <div className="h-16 rounded-lg bg-card ring-1 ring-border/60" />
            </div>
          ))}
        </div>
      ) : variant === "hero" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-4">
            <div className="h-36 rounded-xl bg-canvas ring-1 ring-border/70" />
            <div className="h-28 rounded-xl bg-canvas ring-1 ring-border/70" />
          </div>
          <div className="space-y-3">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="h-11 rounded-lg bg-canvas ring-1 ring-border/70" />
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((card) => (
            <div key={card} className="relative overflow-hidden rounded-xl bg-canvas p-5 ring-1 ring-border/70">
              <div className="flex items-center justify-between gap-3">
                <div className="h-3 w-28 rounded-full bg-muted" />
                <div className="h-5 w-20 rounded-full bg-secondary" />
              </div>
              <div className="mt-4 h-4 w-3/4 rounded-full bg-muted" />
              <div className="mt-2 h-3 w-1/2 rounded-full bg-muted/80" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
