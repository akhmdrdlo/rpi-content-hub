"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { campaigns as defaultCampaigns, type Campaign } from "@/lib/campaigns";
import { formatDate } from "@/lib/dates";
import type { ContentItem } from "@/lib/store";
import { allStatuses, pipelineInfo } from "@/lib/workflow";
import { LockedLabel, MoveMenu, NoticeText, StatusLabel, type CardActions } from "./item-card";
import type { Notice } from "./planner";

type Key = "title" | "publish_date" | "status" | "pipeline" | "campaign_tag";
const columns: { key: Key; label: string }[] = [
  { key: "title", label: "Judul" },
  { key: "publish_date", label: "Tayang" },
  { key: "status", label: "Status" },
  { key: "pipeline", label: "Tipe" },
  { key: "campaign_tag", label: "Kampanye" },
];
const statusOrder = Object.fromEntries(allStatuses.map((s, i) => [s.id, i]));
type Props = { items: ContentItem[]; campaigns?: Campaign[]; actions: CardActions; notice: Notice | null; onAdd: () => void };

export function ListView({ items, campaigns = defaultCampaigns, actions, notice, onAdd }: Props) {
  const campaignName = (tag: string | null) => campaigns.find((c) => c.tag === tag)?.name ?? "—";
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: "publish_date", dir: 1 });

  const value = (it: ContentItem) =>
    sort.key === "status" ? statusOrder[it.status] : sort.key === "campaign_tag" ? campaignName(it.campaign_tag) : (it[sort.key] ?? "");
  // Undated items always sink to the bottom.
  const rows = items.toSorted((a, b) => {
    const va = value(a), vb = value(b);
    if (va === vb) return 0;
    if (va === "") return 1;
    if (vb === "") return -1;
    return (va < vb ? -1 : 1) * sort.dir;
  });

  if (!items.length)
    return (
      <EmptyState
        message="Belum ada konten. Mulai dari satu ide, sisanya mengalir."
        action={
          <Button className="h-11 gap-2 px-5" onClick={onAdd}>
            <Plus aria-hidden /> Tambah ide
          </Button>
        }
      />
    );

  return (
    <div className="overflow-x-auto rounded-2xl bg-card ring-1 ring-border">
      <table className="w-full min-w-[48rem] border-collapse text-sm">
        <caption className="sr-only">Daftar konten, klik judul kolom untuk mengurutkan</caption>
        <thead>
          <tr>
            {columns.map((c) => {
              const active = sort.key === c.key;
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
                  className="border-b border-border px-2 text-left text-xs font-semibold text-muted-foreground"
                >
                  <button
                    type="button"
                    className="inline-flex min-h-11 items-center gap-1 rounded-md px-2 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                    onClick={() => setSort({ key: c.key, dir: active ? (-sort.dir as 1 | -1) : 1 })}
                  >
                    {c.label}
                    {active && (sort.dir === 1 ? <ArrowUp className="size-3.5" aria-hidden /> : <ArrowDown className="size-3.5" aria-hidden />)}
                  </button>
                </th>
              );
            })}
            <th scope="col" className="border-b border-border px-2 text-left text-xs font-semibold text-muted-foreground">
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((it) => (
            <tr key={it.id} className="border-b border-border last:border-b-0">
              <td className="px-2 py-1">
                <button
                  type="button"
                  className="min-h-11 rounded-md px-2 text-left font-semibold outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                  onClick={() => actions.open(it)}
                >
                  {it.title}
                </button>
                {it.locked && (
                  <span className="ml-2 text-xs">
                    <LockedLabel />
                  </span>
                )}
                {notice?.itemId === it.id && (
                  <div className="px-2">
                    <NoticeText notice={notice} />
                  </div>
                )}
              </td>
              <td className="px-4 whitespace-nowrap">{it.publish_date ? formatDate(it.publish_date, { day: "numeric", month: "short", year: "numeric" }) : "—"}</td>
              <td className="px-4 whitespace-nowrap"><StatusLabel status={it.status} /></td>
              <td className="px-4 whitespace-nowrap">{pipelineInfo[it.pipeline].short}</td>
              <td className="px-4">{campaignName(it.campaign_tag)}</td>
              <td className="px-2">
                <MoveMenu item={it} actions={actions} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
