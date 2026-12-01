"use client";

import { useEffect, useState } from "react";
import { ArabesquePattern } from "@/components/brand/arabesque-pattern";
import { Rosette } from "@/components/brand/rosette";
import { StarMedallion } from "@/components/brand/star-medallion";
import { cn } from "@/lib/utils";

const KEY = "rpi_hub_splash_seen";

/**
 * Focal startup entrance: runs once per browser session (~900ms), never blocks
 * initial SSR content if scripts fail, and respects prefers-reduced-motion.
 */
export function StartupSplash() {
  const [phase, setPhase] = useState<"idle" | "enter" | "exit" | "done">("idle");

  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, "1");
    } catch {
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tEnter = setTimeout(() => setPhase("enter"), 0);
    const tExit = setTimeout(() => setPhase("exit"), reduced ? 200 : 880);
    const tDone = setTimeout(() => setPhase("done"), reduced ? 360 : 1260);
    return () => {
      clearTimeout(tEnter);
      clearTimeout(tExit);
      clearTimeout(tDone);
    };
  }, []);

  if (phase === "idle" || phase === "done") return null;

  return (
    <div
      aria-hidden
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-teal-deep text-white transition-opacity duration-350 ease-out",
        phase === "exit" ? "pointer-events-none opacity-0" : "opacity-100",
      )}
    >
      <ArabesquePattern className="opacity-[0.09]" />
      <StarMedallion size={26} drop={90} className="absolute top-0 left-[18%] opacity-90" />
      <StarMedallion size={18} drop={54} className="absolute top-0 right-[20%] opacity-80" />

      <div className="animate-splash-seal relative flex flex-col items-center px-6 text-center">
        <div className="relative grid size-32 place-items-center">
          <Rosette className="animate-rosette-draw size-32 text-gold" strokeWidth={0.9} />
          <div className="absolute rounded-full bg-white px-4 py-1.5 shadow-md">
            <span className="font-heading text-lg font-extrabold tracking-tight text-primary">RPI</span>
          </div>
        </div>

        <p className="mt-5 font-heading text-xl font-bold tracking-tight text-ivory">
          RPI Content Hub
        </p>
        <p className="mt-1 font-serif text-lg text-sand italic">
          Rumah Pelopor Indonesia
        </p>

        <div className="mt-6 h-0.5 w-44 overflow-hidden rounded-full bg-white/15">
          <div className="animate-shimmer-bar h-full w-1/2 rounded-full bg-amber" />
        </div>
      </div>
    </div>
  );
}
