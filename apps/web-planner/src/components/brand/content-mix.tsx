"use client";

import { useEffect, useState } from "react";
import { todayISO } from "@/lib/dates";
import { cn } from "@/lib/utils";

// rules.md: 60% dakwah/hiburan/retensi (Tipe A, C, D) : 40% penggalangan & penyaluran (Tipe B).
const FUNDRAISING = "TYPE_B_MOTION_DONASI";
const TARGET = [60, 40] as const;
const SEG = [
  { label: "Dakwah, hiburan & retensi", stroke: "stroke-primary", dot: "bg-primary" },
  { label: "Penggalangan & penyaluran", stroke: "stroke-navy", dot: "bg-navy" },
];

type Item = { pipeline: string; publish_date: string | null };

/** Monday–Sunday (WIB) of the current week as ISO strings. */
function weekRange() {
  const t = Date.parse(todayISO());
  const monday = t - ((new Date(t).getUTCDay() + 6) % 7) * 86_400_000;
  const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  return [iso(monday), iso(monday + 6 * 86_400_000)] as const;
}

function Ring({ r, width, shares }: { r: number; width: number; shares: readonly number[] }) {
  const c = 2 * Math.PI * r;
  let offset = 0;
  return shares.map((s, i) => {
    const len = (s / 100) * c;
    const el = (
      <circle
        key={i}
        r={r}
        fill="none"
        strokeWidth={width}
        className={cn(SEG[i].stroke, "transition-[stroke-dasharray,stroke-dashoffset] duration-500 ease-out")}
        strokeDasharray={`${Math.max(len - 1.5, 0)} ${c}`}
        strokeDashoffset={-offset}
      />
    );
    offset += len;
    return el;
  });
}

/** Weekly content mix donut: target 60/40, plus this week's actual split once /api/content answers. */
export function ContentMix() {
  const [actual, setActual] = useState<{ shares: [number, number]; total: number } | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/content", { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Item[]>) : null))
      .then((items) => {
        if (!Array.isArray(items)) return;
        const [from, to] = weekRange();
        const week = items.filter((i) => i.publish_date && i.publish_date >= from && i.publish_date <= to);
        if (!week.length) return;
        const fund = week.filter((i) => i.pipeline === FUNDRAISING).length;
        const fundShare = Math.round((fund / week.length) * 100);
        setActual({ shares: [100 - fundShare, fundShare], total: week.length });
      })
      // Endpoint missing or offline: show the target only.
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  const label = actual
    ? `Target 60 persen dakwah, 40 persen penggalangan. Realisasi pekan ini ${actual.shares[0]} persen dakwah, ${actual.shares[1]} persen penggalangan dari ${actual.total} konten.`
    : "Target 60 persen dakwah dan retensi, 40 persen penggalangan dan penyaluran";

  return (
    <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
      <svg viewBox="-60 -60 120 120" role="img" aria-label={label} className="size-40 shrink-0">
        <circle r="58" fill="none" className="stroke-gold/60" strokeWidth="0.5" />
        <g transform="rotate(-90)">
          <Ring r={50} width={9} shares={TARGET} />
          {actual && <Ring r={37} width={6} shares={actual.shares} />}
        </g>
        <circle r={actual ? 31 : 43} fill="none" className="stroke-gold/60" strokeWidth="0.5" strokeDasharray="0.5 2" />
        <text
          className="fill-navy font-heading text-[15px] font-bold tabular-nums"
          textAnchor="middle"
          dominantBaseline="central"
        >
          60:40
        </text>
      </svg>
      <div className="grid flex-1 gap-3">
      <dl className="grid gap-3">
        {SEG.map((s, i) => (
          <div key={s.label} className="flex items-baseline gap-3">
            <span aria-hidden className={cn("size-2.5 shrink-0 translate-y-[-1px] rounded-full", s.dot)} />
            <dt className="text-sm text-muted-foreground">{s.label}</dt>
            <dd className="ml-auto text-right font-heading text-lg font-bold text-navy tabular-nums">
              {TARGET[i]}%
              {actual && (
                <span className="block text-xs font-medium text-muted-foreground">
                  realisasi {actual.shares[i]}%
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {actual
            ? `Cincin luar target, cincin dalam realisasi ${actual.total} konten pekan ini.`
            : "Realisasi tampil setelah konten pekan ini dijadwalkan."}
        </p>
      </div>
    </div>
  );
}
