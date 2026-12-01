import type { ReactNode } from "react";
import { Ornament } from "@/components/ornament";

/** Large cropped hatch rosette + one sentence + one action, per .claude/rules/ui-ux.md. */
export function EmptyState({ message, action, children }: { message: string; action: ReactNode; children?: ReactNode }) {
  return (
    <section className="animate-fade-up relative isolate overflow-hidden rounded-2xl bg-card px-6 py-14 ring-1 ring-gold/35 sm:px-12 sm:py-16">
      <Ornament hatch className="absolute top-1/2 -right-52 -z-10 size-80 -translate-y-1/2 opacity-30 sm:-right-32 sm:size-[30rem]" />
      <p className="max-w-xl font-heading text-xl leading-snug font-semibold text-navy sm:text-2xl">{message}</p>
      {children}
      <div className="mt-8">{action}</div>
    </section>
  );
}
