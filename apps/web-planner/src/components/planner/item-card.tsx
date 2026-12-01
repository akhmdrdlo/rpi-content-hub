"use client";

import { useDraggable } from "@dnd-kit/core";
import { ArrowRightLeft, Copy, FileText, GripVertical, Lock, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDate } from "@/lib/dates";
import { addDays } from "@/lib/hijri";
import type { ContentItem } from "@/lib/store";
import { cn } from "@/lib/utils";
import { allStatuses, pipelineInfo, skitFormatInfo, statusInfo } from "@/lib/workflow";
import type { Notice } from "./planner";

export type CardActions = {
  open: (item: ContentItem) => void;
  move: (id: string, changes: Partial<ContentItem>) => void;
  exportJob: (id: string) => void;
  copyJob: (id: string) => void;
};

export function StatusLabel({ status }: { status: ContentItem["status"] }) {
  const s = statusInfo[status];
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}

export function LockedLabel() {
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-navy">
      <Lock className="size-3.5" aria-hidden />
      Terkunci
    </span>
  );
}

/** Non-drag alternative for every drag action (rules: "Pindahkan ke…"). */
export function MoveMenu({ item, actions }: { item: ContentItem; actions: CardActions }) {
  const ready = item.status === "READY_TO_RENDER";
  const d = item.publish_date;
  const shifts = d
    ? [
        { label: "Mundur 1 hari", to: addDays(d, -1) },
        { label: "Maju 1 hari", to: addDays(d, 1) },
        { label: "Maju 1 minggu", to: addDays(d, 7) },
      ]
    : [];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Pindahkan “${item.title}” ke…`}
        className="grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ArrowRightLeft className="size-4" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{item.locked ? "Terkunci: buka kunci di editor" : "Pindahkan ke status"}</DropdownMenuLabel>
          {allStatuses.map((s) => (
            <DropdownMenuItem
              key={s.id}
              className="min-h-11"
              disabled={item.locked || s.id === item.status}
              onClick={() => actions.move(item.id, { status: s.id })}
            >
              <StatusLabel status={s.id} />
              {s.id === item.status && <span className="ml-auto text-xs text-muted-foreground">sekarang</span>}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {shifts.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Geser tanggal tayang</DropdownMenuLabel>
              {shifts.map((s) => (
                <DropdownMenuItem key={s.label} className="min-h-11" disabled={item.locked} onClick={() => actions.move(item.id, { publish_date: s.to })}>
                  {s.label}
                  <span className="ml-auto text-xs text-muted-foreground">{formatDate(s.to, { day: "numeric", month: "short" })}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </>
        )}
        {ready && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Ekspor</DropdownMenuLabel>
              <DropdownMenuItem className="min-h-11" onClick={() => actions.exportJob(item.id)}>
                <Send aria-hidden /> Ekspor ke Claude Code
              </DropdownMenuItem>
              <DropdownMenuItem className="min-h-11" onClick={() => actions.copyJob(item.id)}>
                <Copy aria-hidden /> Salin Job JSON
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function NoticeText({ notice }: { notice: Notice | null }) {
  if (!notice) return null;
  return (
    <p
      role={notice.tone === "error" ? "alert" : "status"}
      className={cn("mt-2 text-xs leading-snug font-medium break-words", notice.tone === "error" ? "text-destructive" : "text-secondary-foreground")}
    >
      {notice.tone === "error" ? "Gagal: " : ""}
      {notice.text}
    </p>
  );
}

export function ItemCard({ item, compact, actions, notice }: { item: ContentItem; compact: boolean; actions: CardActions; notice: Notice | null }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: item.id, disabled: item.locked });

  return (
    <div ref={setNodeRef} className={cn("card-lift rounded-lg bg-card ring-1 ring-border", compact ? "p-1" : "p-2", isDragging && "opacity-40")}>
      <div className={cn("flex items-start gap-0.5", compact && "flex-wrap")}>
        {item.locked ? (
          <span className="grid size-11 shrink-0 place-items-center text-navy" title="Terkunci: tidak bisa diseret">
            <Lock className="size-4" aria-label="Terkunci" />
          </span>
        ) : (
          <button
            type="button"
            className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            {...listeners}
            {...attributes}
            aria-label={`Seret “${item.title}”`}
          >
            <GripVertical className="size-4" aria-hidden />
          </button>
        )}
        <button
          type="button"
          onClick={() => actions.open(item)}
          className={cn("min-h-11 min-w-0 flex-1 rounded-md px-1 py-1 text-left outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50", compact && "order-first basis-full")}
        >
          <span className={cn("block font-semibold leading-snug break-words", compact ? "text-xs" : "text-sm")}>{item.title}</span>
          <span className="mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5 text-[0.7rem] text-muted-foreground">
            <StatusLabel status={item.status} />
            <span>Tipe {pipelineInfo[item.pipeline].short}</span>
            {!compact && item.publish_date && <span>{formatDate(item.publish_date, { day: "numeric", month: "short" })}</span>}
            {!compact && item.skit_format && (
              <span className="rounded bg-secondary px-1.5 py-0.2 font-medium text-secondary-foreground">
                {skitFormatInfo[item.skit_format].label}
              </span>
            )}
            {!compact && item.full_script && (
              <span className="inline-flex items-center gap-0.5 font-medium text-primary">
                <FileText className="size-3" aria-hidden /> Naskah
              </span>
            )}
            {item.locked && <LockedLabel />}
          </span>
          {!compact && item.description && (
            <span className="mt-1.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
              {item.description}
            </span>
          )}
        </button>
        <div className="ml-auto">
          <MoveMenu item={item} actions={actions} />
        </div>
      </div>
      {!compact && item.status === "READY_TO_RENDER" && (
        <div className="mt-2 flex flex-wrap gap-2">
          <Button className="h-11 gap-2 px-3" onClick={() => actions.exportJob(item.id)}>
            <Send aria-hidden /> Ekspor ke Claude Code
          </Button>
          <Button variant="outline" className="h-11 gap-2 px-3" onClick={() => actions.copyJob(item.id)}>
            <Copy aria-hidden /> Salin Job JSON
          </Button>
        </div>
      )}
      <NoticeText notice={notice} />
    </div>
  );
}
