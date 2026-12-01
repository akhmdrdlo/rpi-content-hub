"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { Plus } from "lucide-react";
import type { DalilOption } from "@/app/api/content/shared";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { addDays } from "@/lib/hijri";
import { campaigns as defaultCampaigns, type Campaign } from "@/lib/campaigns";
import type { ContentItem } from "@/lib/store";
import { blankSource, isFundraising, statusInfo, type Status } from "@/lib/workflow";
import { CalendarView } from "./calendar-view";
import { ItemCard, type CardActions } from "./item-card";
import { Editor, type Draft } from "./editor";
import { KanbanView } from "./kanban-view";
import { ListView } from "./list-view";

export type Notice = { itemId?: string; text: string; tone: "error" | "ok" };

const json = { "Content-Type": "application/json" };

export function Planner({
  initialItems,
  dalil,
  campaigns = defaultCampaigns,
  today,
}: {
  initialItems: ContentItem[];
  dalil: DalilOption[];
  campaigns?: Campaign[];
  today: string;
}) {
  const [items, setItems] = useState(initialItems);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));

  const replace = (item: ContentItem) => setItems((xs) => xs.map((x) => (x.id === item.id ? item : x)));

  async function patch(id: string, changes: Partial<ContentItem>) {
    const before = items.find((x) => x.id === id);
    if (!before) return;
    replace({ ...before, ...changes }); // optimistic
    const res = await fetch(`/api/content/${id}`, { method: "PATCH", headers: json, body: JSON.stringify(changes) });
    const data = await res.json().catch(() => ({ error: "Server tidak merespons." }));
    if (!res.ok) {
      replace(before);
      setNotice({ itemId: id, text: data.error, tone: "error" });
      return;
    }
    replace(data.item);
    setNotice(null);
  }

  /** Returns an error message, or null when saved. */
  async function save(draft: Draft): Promise<string | null> {
    const { id, ...fields } = draft;
    const res = await fetch(id ? `/api/content/${id}` : "/api/content", {
      method: id ? "PATCH" : "POST",
      headers: json,
      body: JSON.stringify(fields),
    });
    const data = await res.json().catch(() => ({ error: "Server tidak merespons." }));
    if (!res.ok) return data.error;
    setItems((xs) => (id ? xs.map((x) => (x.id === id ? data.item : x)) : [...xs, data.item]));
    setNotice({ itemId: data.item.id, text: id ? "Perubahan tersimpan." : "Ide baru tercatat.", tone: "ok" });
    return null;
  }

  async function remove(id: string): Promise<string | null> {
    const res = await fetch(`/api/content/${id}`, { method: "DELETE" });
    if (!res.ok) return (await res.json().catch(() => ({}))).error ?? "Gagal menghapus.";
    setItems((xs) => xs.filter((x) => x.id !== id));
    setNotice({ text: "Kartu dihapus.", tone: "ok" });
    return null;
  }

  async function fetchJob(id: string) {
    const res = await fetch(`/api/content/${id}/job`);
    const data = await res.json().catch(() => ({ error: "Server tidak merespons." }));
    if (!res.ok) setNotice({ itemId: id, text: data.error, tone: "error" });
    return res.ok ? (data.job as { job_id: string }) : null;
  }

  async function exportJob(id: string) {
    // Retry once: another export may have taken the same job number in between.
    for (let attempt = 0; attempt < 2; attempt++) {
      const job = await fetchJob(id);
      if (!job) return;
      const res = await fetch("/api/export-job", { method: "POST", headers: json, body: JSON.stringify(job) });
      const data = await res.json().catch(() => ({ error: "Server tidak merespons." }));
      if (res.ok) return setNotice({ itemId: id, text: `Job ${data.job_id} masuk antrean: ${data.path}`, tone: "ok" });
      if (res.status !== 409) {
        const issues = (data.issues ?? []).map((i: { path: string[]; message: string }) => `${i.path.join(".")}: ${i.message}`);
        return setNotice({ itemId: id, text: [data.error, ...issues].join(" · "), tone: "error" });
      }
    }
    setNotice({ itemId: id, text: "Nomor job bentrok terus. Coba lagi sebentar.", tone: "error" });
  }

  async function copyJob(id: string) {
    const job = await fetchJob(id);
    if (!job) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(job, null, 2));
      setNotice({ itemId: id, text: `Job ${job.job_id} tersalin ke clipboard.`, tone: "ok" });
    } catch {
      setNotice({ itemId: id, text: "Browser menolak akses clipboard.", tone: "error" });
    }
  }

  const actions: CardActions = {
    open: (item) => setEditing(item),
    move: patch,
    exportJob,
    copyJob,
  };
  const renderCard = (item: ContentItem, compact = false) => (
    <ItemCard key={item.id} item={item} compact={compact} actions={actions} notice={notice?.itemId === item.id ? notice : null} />
  );

  function onDragEnd({ active, over }: DragEndEvent) {
    setDragId(null);
    const item = items.find((x) => x.id === active.id);
    if (!item || !over) return;
    const [kind, value] = String(over.id).split(":");
    if (kind === "day" && value !== item.publish_date) patch(item.id, { publish_date: value });
    if (kind === "status" && value !== item.status) patch(item.id, { status: value as Status });
  }

  const dragged = items.find((x) => x.id === dragId);
  const describe = (id: string | number | undefined) => items.find((x) => x.id === id)?.title ?? "kartu";
  const target = (id: string | number | undefined) => {
    const [kind, value] = String(id).split(":");
    return kind === "day" ? `tanggal ${value}` : `kolom ${statusInfo[value as Status]?.label ?? value}`;
  };

  return (
    <DndContext
      id="planner-dnd"
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={({ active }) => setDragId(String(active.id))}
      onDragCancel={() => setDragId(null)}
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable: "Tekan spasi atau Enter untuk mengangkat kartu, panah untuk memindah, spasi lagi untuk menaruh, Esc untuk batal.",
        },
        announcements: {
          onDragStart: ({ active }) => `Mengangkat ${describe(active.id)}.`,
          onDragOver: ({ active, over }) => (over ? `${describe(active.id)} di atas ${target(over.id)}.` : `${describe(active.id)} tidak di atas target.`),
          onDragEnd: ({ active, over }) => (over ? `${describe(active.id)} ditaruh di ${target(over.id)}.` : `${describe(active.id)} batal dipindah.`),
          onDragCancel: ({ active }) => `Batal memindah ${describe(active.id)}.`,
        },
      }}
    >
      <MixBanner items={items} today={today} />

      {notice && !notice.itemId && (
        <p role="status" className="mb-4 rounded-lg bg-secondary px-4 py-3 text-sm text-secondary-foreground">
          {notice.text}
        </p>
      )}

      <Tabs defaultValue="kalender" className="gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="h-11! w-full sm:w-fit">
            <TabsTrigger value="kalender" className="min-h-10 px-4">Kalender</TabsTrigger>
            <TabsTrigger value="kanban" className="min-h-10 px-4">Kanban</TabsTrigger>
            <TabsTrigger value="daftar" className="min-h-10 px-4">Daftar</TabsTrigger>
          </TabsList>
          <Button className="h-11 gap-2 px-5" onClick={() => setEditing({ ...emptyDraft })}>
            <Plus aria-hidden />
            Tambah ide
          </Button>
        </div>
        <TabsContent value="kalender">
          <CalendarView items={items} campaigns={campaigns} today={today} renderCard={renderCard} />
        </TabsContent>
        <TabsContent value="kanban">
          <KanbanView items={items} renderCard={renderCard} onAdd={() => setEditing({ ...emptyDraft })} />
        </TabsContent>
        <TabsContent value="daftar">
          <ListView items={items} campaigns={campaigns} actions={actions} notice={notice} onAdd={() => setEditing({ ...emptyDraft })} />
        </TabsContent>
      </Tabs>

      <DragOverlay>
        {dragged ? (
          <div className="max-w-60 rounded-lg bg-card px-3 py-2 text-sm font-semibold shadow-lg ring-1 ring-primary">{dragged.title}</div>
        ) : null}
      </DragOverlay>

      <Editor
        draft={editing}
        dalil={dalil}
        campaigns={campaigns}
        onClose={() => setEditing(null)}
        onSave={save}
        onDelete={remove}
      />
    </DndContext>
  );
}

const emptyDraft: Draft = {
  title: "",
  campaign_tag: null,
  pipeline: "TYPE_A_CLIPPER",
  status: "IDEA",
  publish_date: null,
  locked: false,
  hook_3sec: "",
  script_points: [],
  caption: "",
  asset_paths: [],
  ...blankSource,
  dalil_id: null,
  dalil_checked: false,
  dignified_checked: false,
};

/** Current week's mix against the 60:40 dakwah:penggalangan target (rules.md §3). */
function MixBanner({ items, today }: { items: ContentItem[]; today: string }) {
  const monday = addDays(today, -((new Date(today).getUTCDay() + 6) % 7));
  const sunday = addDays(monday, 6);
  const week = items.filter((x) => x.publish_date && x.publish_date >= monday && x.publish_date <= sunday);
  const fund = week.filter(isFundraising).length;
  const pct = week.length ? Math.round((fund / week.length) * 100) : 0;
  const off = week.length > 0 && Math.abs(pct - 40) > 10;

  return (
    <section aria-label="Rasio konten minggu ini" className="mb-6 rounded-2xl bg-card px-5 py-4 ring-1 ring-border">
      {week.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Minggu ini belum ada konten terjadwal. Target rasio: 60% dakwah, 40% penggalangan.
        </p>
      ) : (
        <>
          <p className="text-sm">
            <span className="font-semibold">Minggu ini:</span> {week.length - fund} dakwah ({100 - pct}%) · {fund} penggalangan ({pct}%)
            <span className="text-muted-foreground"> — target 60:40</span>
          </p>
          <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
            <div className="bg-primary" style={{ width: `${100 - pct}%` }} />
            <div className="bg-navy" style={{ width: `${pct}%` }} />
          </div>
          {off && (
            <p role="status" className="mt-2 text-sm font-semibold text-navy">
              Perlu diseimbangkan:{" "}
              {pct > 40 ? "terlalu banyak konten penggalangan, tambah dakwah/retensi." : "konten penggalangan masih kurang dari target."}
            </p>
          )}
        </>
      )}
    </section>
  );
}
