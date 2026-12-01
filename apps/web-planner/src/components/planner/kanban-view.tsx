"use client";

import type { ReactNode } from "react";
import { useDroppable } from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import type { ContentItem } from "@/lib/store";
import { cn } from "@/lib/utils";
import { stages } from "@/lib/workflow";

type Props = { items: ContentItem[]; renderCard: (item: ContentItem) => ReactNode; onAdd: () => void };

export function KanbanView({ items, renderCard, onAdd }: Props) {
  const published = items.filter((x) => x.status === "PUBLISHED").length;
  return (
    <section aria-labelledby="board-heading">
      <h2 id="board-heading" className="text-lg font-bold">
        Papan alur konten
      </h2>
      <p className="mt-1 mb-5 text-sm text-muted-foreground">
        Kartu boleh masuk Siap render setelah dalil dicek dan penerima manfaat tidak dieksploitasi.
        {published > 0 && ` ${published} kartu sudah terbit (lihat di Daftar).`}
      </p>
      {items.length === 0 ? (
        <EmptyState
          message="Papan masih kosong. Catat ide pertama, nanti kartunya muncul di kolom Ide."
          action={
            <Button className="h-11 gap-2 px-5" onClick={onAdd}>
              <Plus aria-hidden /> Tambah ide
            </Button>
          }
        />
      ) : (
        <ol className="flex snap-x gap-4 overflow-x-auto pb-2">
          {stages.map((s) => (
            <Column key={s.id} stage={s} items={items.filter((x) => x.status === s.id)} renderCard={renderCard} />
          ))}
        </ol>
      )}
    </section>
  );
}

function Column({ stage, items, renderCard }: { stage: (typeof stages)[number]; items: ContentItem[]; renderCard: Props["renderCard"] }) {
  const { setNodeRef, isOver } = useDroppable({ id: `status:${stage.id}` });
  return (
    <li
      ref={setNodeRef}
      className={cn("w-72 shrink-0 snap-start rounded-xl bg-muted/70 p-3", isOver && "outline-2 outline-primary")}
      aria-label={`Kolom ${stage.label}, ${items.length} kartu`}
    >
      <h3 className="flex items-center gap-2 px-1 text-sm font-semibold">
        <span aria-hidden className={cn("size-2 rounded-full", stage.dot)} />
        {stage.label}
        <span className="ml-auto font-normal text-muted-foreground tabular-nums">{items.length}</span>
      </h3>
      <ul className="mt-3 min-h-24 space-y-2">
        {items.length ? items.map((it) => <li key={it.id}>{renderCard(it)}</li>) : <li className="px-1 pt-4 text-xs text-muted-foreground">Belum ada kartu.</li>}
      </ul>
    </li>
  );
}
