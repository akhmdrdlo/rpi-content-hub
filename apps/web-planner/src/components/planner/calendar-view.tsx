"use client";

import { useState, type ReactNode } from "react";
import { useDroppable } from "@dnd-kit/core";
import { ChevronLeft, ChevronRight, Lock, Moon, Star, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { campaigns as defaultCampaigns, markersFor, type Campaign } from "@/lib/campaigns";
import { formatDate, hijriParts } from "@/lib/dates";
import { countdowns, momentFlags, momentLabels, type MomentFlag } from "@/lib/hijri";
import type { ContentItem } from "@/lib/store";
import { cn } from "@/lib/utils";

// Monday-first week, as commonly used in Indonesia.
const weekdays = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Ahad"];
const flagIcon: Record<MomentFlag, typeof Sun> = { jumat: Star, senin: Sun, kamis: Sun, bidh: Moon };

type Props = { items: ContentItem[]; campaigns?: Campaign[]; today: string; renderCard: (item: ContentItem, compact?: boolean) => ReactNode };

export function CalendarView({ items, campaigns = defaultCampaigns, today, renderCard }: Props) {
  const [month, setMonth] = useState(today.slice(0, 7)); // "YYYY-MM"
  const [y, m] = month.split("-").map(Number);
  const shift = (n: number) => setMonth(new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7));

  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const cells: (string | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  const first = hijriParts(`${month}-01`);
  const last = hijriParts(`${month}-${daysInMonth}`);
  const hijriSpan = first.month === last.month ? `${first.month} ${first.year}` : `${first.month} – ${last.month} ${last.year}`;

  const byDay = new Map<string, ContentItem[]>();
  for (const it of items) if (it.publish_date) byDay.set(it.publish_date, [...(byDay.get(it.publish_date) ?? []), it]);
  const unscheduled = items.filter((it) => !it.publish_date);

  return (
    <section aria-labelledby="calendar-heading">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id="calendar-heading" className="text-2xl font-bold tracking-tight">
            {formatDate(`${month}-01`, { month: "long", year: "numeric" })}
          </h2>
          <p className="text-sm text-muted-foreground">{hijriSpan} H</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="size-11" aria-label="Bulan sebelumnya" onClick={() => shift(-1)}>
            <ChevronLeft aria-hidden />
          </Button>
          <Button variant="outline" className="h-11 px-4" onClick={() => setMonth(today.slice(0, 7))}>
            Bulan ini
          </Button>
          <Button variant="outline" className="size-11" aria-label="Bulan berikutnya" onClick={() => shift(1)}>
            <ChevronRight aria-hidden />
          </Button>
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm" aria-label="Hitung mundur momentum">
        {countdowns(today).map((c) => (
          <li key={c.label}>
            <span className="font-semibold text-navy">{c.label}</span>{" "}
            <span className="text-muted-foreground">
              {c.days === 0 ? "hari ini" : `${c.days} hari lagi`} ({formatDate(c.date, { day: "numeric", month: "long", year: "numeric" })})
            </span>
          </li>
        ))}
      </ul>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground" aria-label="Keterangan">
        {(Object.keys(momentLabels) as MomentFlag[]).map((f) => {
          const Icon = flagIcon[f];
          return (
            <li key={f} className="flex items-center gap-1.5">
              <Icon className="size-3.5 text-navy" aria-hidden />
              {momentLabels[f].long}
            </li>
          );
        })}
        <li className="flex items-center gap-1.5">
          <Lock className="size-3.5 text-navy" aria-hidden />
          Batas kampanye / kartu terkunci, tidak bisa digeser
        </li>
      </ul>

      <div className="mt-4 overflow-x-auto rounded-2xl bg-card ring-1 ring-border">
        <table className="w-full min-w-[64rem] table-fixed border-collapse">
          <thead>
            <tr>
              {weekdays.map((d) => (
                <th key={d} scope="col" className="border-b border-border px-3 py-3 text-left text-xs font-semibold text-muted-foreground">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, w) => (
              <tr key={w}>
                {week.map((iso, i) =>
                  iso ? (
                    <DayCell key={iso} iso={iso} today={today} campaigns={campaigns} items={byDay.get(iso) ?? []} renderCard={renderCard} />
                  ) : (
                    <td key={i} className="border-b border-border bg-muted/40" />
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold">Belum dijadwalkan</h3>
        {unscheduled.length ? (
          <>
            <p className="mt-1 text-xs text-muted-foreground">Seret ke tanggal, atau isi tanggal tayang di editor.</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {unscheduled.map((it) => (
                <li key={it.id}>{renderCard(it)}</li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-1 text-xs text-muted-foreground">Semua kartu sudah punya tanggal tayang.</p>
        )}
      </div>
    </section>
  );
}

function DayCell({ iso, today, campaigns, items, renderCard }: { iso: string; today: string; campaigns: Campaign[]; items: ContentItem[]; renderCard: Props["renderCard"] }) {
  const { setNodeRef, isOver } = useDroppable({ id: `day:${iso}` });
  const h = hijriParts(iso);
  const flags = momentFlags(iso);
  const isToday = iso === today;
  return (
    <td
      ref={setNodeRef}
      className={cn(
        "h-32 border-b border-l border-border px-2 py-2 align-top first:border-l-0",
        flags.includes("jumat") && "bg-amber/10",
        isOver && "bg-secondary outline-2 -outline-offset-2 outline-primary",
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span
          className={cn(
            "grid size-8 place-items-center rounded-full font-heading text-base font-bold text-navy tabular-nums",
            isToday && "bg-primary text-primary-foreground",
          )}
        >
          {Number(iso.slice(8))}
          {isToday && <span className="sr-only"> (hari ini)</span>}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums" title={`${h.day} ${h.month} ${h.year} H`}>
          {h.day === "1" ? `1 ${h.month}` : h.day}
        </span>
      </div>
      {flags.length > 0 && (
        <ul className="mt-1 flex flex-wrap gap-1">
          {flags.map((f) => {
            const Icon = flagIcon[f];
            return (
              <li key={f} title={momentLabels[f].long} className="inline-flex items-center gap-0.5 rounded bg-secondary px-1 text-[0.65rem] font-medium text-secondary-foreground">
                <Icon className="size-2.5" aria-hidden />
                {momentLabels[f].short}
              </li>
            );
          })}
        </ul>
      )}
      {markersFor(iso, campaigns).map((mk) => (
        <p
          key={mk.label}
          title={mk.title}
          className={cn(
            "mt-1 flex items-start gap-1 rounded-md px-1.5 py-0.5 text-[0.7rem] leading-tight font-semibold",
            mk.locked ? "bg-amber text-amber-foreground" : "bg-muted text-foreground",
          )}
        >
          {mk.locked && <Lock className="mt-px size-3 shrink-0" aria-label="Terkunci" />}
          {mk.label}
        </p>
      ))}
      {items.length > 0 && <ul className="mt-1.5 space-y-1">{items.map((it) => <li key={it.id}>{renderCard(it, true)}</li>)}</ul>}
    </td>
  );
}
