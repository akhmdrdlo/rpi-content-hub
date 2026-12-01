import { campaigns } from "./campaigns";
import { formatDate } from "./dates";
import type { ContentItem } from "./store";

// Single status map (rules.md §4). PUBLISHED lives outside the board.
export const stages = [
  { id: "IDEA", label: "Ide", dot: "bg-muted-foreground" },
  { id: "SCRIPTING", label: "Naskah", dot: "bg-navy" },
  { id: "PRODUCTION", label: "Produksi", dot: "bg-navy" },
  { id: "REVIEW", label: "Review", dot: "bg-amber" },
  { id: "READY_TO_RENDER", label: "Siap render", dot: "bg-primary" },
  { id: "SCHEDULED", label: "Terjadwal", dot: "bg-primary" },
] as const;

export const allStatuses = [...stages, { id: "PUBLISHED", label: "Terbit", dot: "bg-foreground" }] as const;
export type Status = (typeof allStatuses)[number]["id"];
export const statusInfo = Object.fromEntries(allStatuses.map((s) => [s.id, s])) as Record<
  Status,
  (typeof allStatuses)[number]
>;

// Statuses behind the Syariah gate (rules.md §4).
const gated = new Set<string>(["READY_TO_RENDER", "SCHEDULED", "PUBLISHED"]);

type RuleInput = Pick<ContentItem, "status" | "pipeline" | "campaign_tag" | "publish_date" | "dalil_checked" | "dignified_checked">;

export const isFundraising = (item: Pick<ContentItem, "pipeline" | "campaign_tag">) =>
  item.pipeline === "TYPE_B_MOTION_DONASI" || campaigns.find((c) => c.tag === item.campaign_tag)?.pillar === "fundraising";

const day = (iso: string) => formatDate(iso, { day: "numeric", month: "long" });

/** Editorial hard rules shared by the API (enforced) and the UI (explained). Returns an Indonesian message or null. */
export function ruleError(item: RuleInput): string | null {
  if (gated.has(item.status) && !(item.dalil_checked && item.dignified_checked))
    return "Belum bisa masuk Siap render: centang dulu cek dalil dan dignified storytelling di checklist Syariah.";

  // A campaign with a hard deadline phase: after that deadline, fundraising content may only air inside a later phase window.
  const c = campaigns.find((x) => x.tag === item.campaign_tag);
  const hard = c?.phases?.find((p) => p.hard_deadline);
  const d = item.publish_date;
  if (c && hard && d && isFundraising(item) && d > hard.end) {
    const later = c.phases!.filter((p) => p.start && p.start > hard.end);
    if (!later.some((p) => p.start! <= d && d <= p.end)) {
      const windows = later.map((p) => `${p.name} (${day(p.start!)}–${day(p.end)})`).join(", ");
      return `${c.name}: konten ${hard.name} wajib tayang paling lambat ${formatDate(hard.end, { day: "numeric", month: "long", year: "numeric" })}.${windows ? ` Setelah itu hanya untuk fase ${windows}.` : ""}`;
    }
  }
  return null;
}

export const pipelineInfo = {
  TYPE_A_CLIPPER: { short: "A", label: "Tipe A · Klip kajian", desc: "Potongan kajian ustadz dengan subtitle kinetik." },
  TYPE_B_MOTION_DONASI: { short: "B", label: "Tipe B · Motion donasi", desc: "Ajakan sedekah atau kabar penyaluran, lengkap dengan paket donasi." },
  TYPE_C_VECTOR_ANIM: { short: "C", label: "Tipe C · Animasi vektor", desc: "Sirah dan edukasi animasi, tanpa menggambarkan wajah Nabi dan sahabat." },
  TYPE_D_SKITS_DOC: { short: "D", label: "Tipe D · Skit & dokumenter", desc: "Skit 1 orang (penjelas pelajaran / relatable moment + teks video) atau kisah Lansia Produktif." },
} as const;

export const skitFormatInfo = {
  solo_presenter: {
    label: "1 Orang Menjelaskan (Pelajaran)",
    desc: "Satu host/talent berbicara langsung ke kamera menyampaikan hikmah atau pelajaran singkat.",
  },
  solo_relatable: {
    label: "1 Model Relatable + Teks di Video",
    desc: "Satu model memperagakan momen sehari-hari tanpa dialog panjang; pesan tampil lewat caption besar di layar.",
  },
  doc_story: {
    label: "Dokumenter / Profil Singkat",
    desc: "Potret kegiatan nyata atau Lansia Produktif dengan narasi & teks layar bermartabat.",
  },
} as const;

/** Pipelines that render from a source recording (job spec `source`). */
export const usesSource = (p: ContentItem["pipeline"]) => p === "TYPE_A_CLIPPER" || p === "TYPE_D_SKITS_DOC";

export const blankSource = {
  description: "",
  full_script: "",
  skit_format: "",
  source_url: "",
  source_start: "",
  source_end: "",
  source_file: "",
  speaker: "",
} satisfies Partial<ContentItem>;
