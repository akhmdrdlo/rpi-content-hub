import { z } from "zod";
import { aiErrorResponse, askJSON, loadVerifiedDalil } from "@/lib/ai";
import { listCampaigns } from "@/lib/campaigns-store";
import { daysBetween } from "@/lib/dates";
import { planSystemPrompt } from "@/lib/prompts";
import { list, mutate, newId, now, type ContentItem } from "@/lib/store";
import { blankSource } from "@/lib/workflow";
import { draftItemSchema, repairPlan, type RepairContext } from "./repair";

const MAX_DAYS = 31;
const MAX_ITEMS = 60;

const periodSchema = z
  .object({ start_date: z.iso.date(), end_date: z.iso.date() })
  .refine((p) => p.start_date <= p.end_date, { message: "Tanggal mulai harus sebelum tanggal selesai." })
  .refine((p) => daysBetween(p.start_date, p.end_date) < MAX_DAYS, { message: `Periode maksimal ${MAX_DAYS} hari.` });

const previewSchema = periodSchema.and(
  z.object({
    commit: z.literal(false).optional(),
    campaign_tags: z.array(z.string().min(1)).min(1, "Pilih minimal satu kampanye."),
    posts_per_week: z.int().min(1).max(14),
  }),
);

const commitSchema = z.object({
  commit: z.literal(true),
  start_date: z.iso.date().optional(),
  end_date: z.iso.date().optional(),
  items: z.array(draftItemSchema).min(1).max(MAX_ITEMS),
});

const modelOutputSchema = z.object({ items: z.array(draftItemSchema) });

const phasesFrom = (rows: Awaited<ReturnType<typeof listCampaigns>>) =>
  Object.fromEntries(rows.map((c) => [c.tag, c.phases])) as RepairContext["phases"];

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body harus berupa JSON yang valid." }, { status: 400 });
  }

  const isCommit = typeof body === "object" && body !== null && (body as { commit?: unknown }).commit === true;
  return isCommit ? commit(body) : preview(body);
}

async function commit(body: unknown) {
  const parsed = commitSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Data rencana tidak valid.", issues: parsed.error.issues }, { status: 400 });
  const { items: drafts, start_date, end_date } = parsed.data;

  // Never trust the client copy: re-apply the same hard rules before saving.
  const [dalil, campaignList] = await Promise.all([loadVerifiedDalil(), listCampaigns()]);
  const { items, dropped } = repairPlan(drafts, {
    start_date,
    end_date,
    phases: phasesFrom(campaignList),
    verifiedDalilIds: new Set(dalil.map((d) => d.id)),
  });
  if (items.length === 0) return Response.json({ error: "Tidak ada item yang lolos aturan kampanye.", dropped }, { status: 422 });

  const stamp = now();
  const created: ContentItem[] = items.map((d) => ({
    ...d,
    id: newId(),
    status: "IDEA",
    source: "ai",
    locked: false,
    reference_video_id: null,
    asset_paths: [],
    ...blankSource,
    dalil_checked: false,
    dignified_checked: false,
    created_at: stamp,
    updated_at: stamp,
  }));
  // Append-only: existing (including locked) items are never touched.
  await mutate("content-items", (rows) => {
    rows.push(...created);
  });
  return Response.json({ ok: true, created, dropped }, { status: 201 });
}

async function preview(body: unknown) {
  const parsed = previewSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Permintaan tidak valid.", issues: parsed.error.issues }, { status: 400 });
  const input = parsed.data;

  try {
    const [existing, dalil, campaignList] = await Promise.all([list("content-items"), loadVerifiedDalil(), listCampaigns()]);
    const phases = phasesFrom(campaignList);
    const fixed = existing
      .filter((i) => i.publish_date && i.publish_date >= input.start_date && i.publish_date <= input.end_date)
      .map((i) => ({
        publish_date: i.publish_date,
        title: i.title,
        campaign_tag: i.campaign_tag,
        pipeline: i.pipeline,
        locked: i.locked,
      }));
    const days = daysBetween(input.start_date, input.end_date) + 1;
    const target = Math.max(0, Math.min(MAX_ITEMS, Math.round((days / 7) * input.posts_per_week) - fixed.length));
    if (target === 0) return Response.json({ items: [], dropped: [], fixed, note: "Periode ini sudah penuh oleh slot tetap." });

    if (!process.env.ANTHROPIC_API_KEY) {
      const drafts = buildTemplatePlan(input.start_date, input.end_date, input.campaign_tags, target, fixed.map((f) => f.publish_date!));
      const { items, dropped } = repairPlan(drafts, {
        start_date: input.start_date,
        end_date: input.end_date,
        phases,
        verifiedDalilIds: new Set(dalil.map((d) => d.id)),
      });
      return Response.json({
        items,
        dropped,
        fixed,
        note: "Disusun otomatis dari template aturan kampanye RPI (ANTHROPIC_API_KEY belum diisi).",
      });
    }

    const user = JSON.stringify({
      periode: { mulai: input.start_date, selesai: input.end_date },
      kampanye: input.campaign_tags,
      konten_per_minggu: input.posts_per_week,
      jumlah_item_baru: target,
      slot_tetap: fixed,
    });
    const out = await askJSON(planSystemPrompt(dalil), user, modelOutputSchema);
    const { items, dropped } = repairPlan(out.items.slice(0, MAX_ITEMS), {
      start_date: input.start_date,
      end_date: input.end_date,
      phases,
      verifiedDalilIds: new Set(dalil.map((d) => d.id)),
    });
    return Response.json({ items, dropped, fixed });
  } catch (err) {
    return aiErrorResponse(err);
  }
}

const TEMPLATE_SEEDS: Omit<z.infer<typeof draftItemSchema>, "publish_date">[] = [
  {
    title: "Ajakan Sedekah Alat Tulis · Paket Belajar",
    campaign_tag: "sedekah-alat-tulis",
    pipeline: "TYPE_B_MOTION_DONASI",
    hook_3sec: "SATU PAKET ALAT TULIS, SATU LANGKAH CITA-CITA",
    script_points: ["Semangat belajar anak dhuafa", "Paket mulai Rp 50.000", "BSI 2025-2045-09"],
    caption: "Yuk titipkan paket alat tulis sebelum 8 Desember melalui BSI 2025-2045-09 a.n. Rumah Pelopor Indonesia. @kamipelopor",
    dalil_id: null,
  },
  {
    title: "Klip Kajian · Keberkahan Harta yang Dibagikan",
    campaign_tag: "sedekah-dhuafa",
    pipeline: "TYPE_A_CLIPPER",
    hook_3sec: "HARTA YANG KITA BAGIKAN AKAN KEKAL",
    script_points: ["Potongan kajian rezeki & sedekah", "Subtitle kinetik", "Ajakan lembut berbagi"],
    caption: "Semoga setiap kebaikan yang kita titipkan menjadi amal jariyah yang terus mengalir. @kamipelopor",
    dalil_id: null,
  },
  {
    title: "Sirah & Edukasi · Teladan Semangat Menuntut Ilmu",
    campaign_tag: "dakwah-retensi",
    pipeline: "TYPE_C_VECTOR_ANIM",
    hook_3sec: "CAHAYA ILMU YANG TAK PERNAH PADAM",
    script_points: ["Kisah adab menuntut ilmu", "Animasi vektor tanpa sosok", "Pesan hikmah harian"],
    caption: "Menjaga semangat belajar adalah warisan terbaik untuk generasi pelopor. @kamipelopor",
    dalil_id: null,
  },
  {
    title: "Lansia Produktif · Kemandirian di Usia Senja",
    campaign_tag: "lansia-produktif",
    pipeline: "TYPE_D_SKITS_DOC",
    hook_3sec: "USIA SENJA BUKAN ALASAN BERHENTI BERKARYA",
    script_points: ["Potret kemandirian lansia pelopor", "Pemeriksaan kesehatan rutin", "Apresiasi etos kerja"],
    caption: "Memuliakan kemandirian dan semangat para lansia pelopor bersama www.rumahpelopor.org. @kamipelopor",
    dalil_id: null,
  },
  {
    title: "Skit 1 Model · Kebaikan Kecil di Awal Hari",
    campaign_tag: "dakwah-retensi",
    pipeline: "TYPE_D_SKITS_DOC",
    hook_3sec: "HAL SEDERHANA YANG SERING TERLUPA DI PAGI HARI",
    script_points: ["1 model relatable moment tanpa dialog panjang", "Pesan tampil lewat caption besar di layar"],
    caption: "Mulai hari dengan niat baik dan senyum tulus untuk sekitar kita. @kamipelopor",
    dalil_id: null,
  },
];

function buildTemplatePlan(
  start: string,
  end: string,
  allowedTags: string[],
  count: number,
  takenDates: string[],
) {
  const taken = new Set(takenDates);
  const totalDays = daysBetween(start, end) + 1;
  const freeDates: string[] = [];
  for (let i = 0; i < totalDays; i++) {
    const iso = new Date(Date.parse(start) + i * 86_400_000).toISOString().slice(0, 10);
    if (!taken.has(iso)) freeDates.push(iso);
  }
  const pool = TEMPLATE_SEEDS.filter((s) => !s.campaign_tag || allowedTags.includes(s.campaign_tag));
  const seeds = pool.length ? pool : TEMPLATE_SEEDS;
  return Array.from({ length: Math.min(count, freeDates.length || count) }, (_, idx) => ({
    ...seeds[idx % seeds.length],
    publish_date: freeDates[idx % Math.max(freeDates.length, 1)] ?? start,
  }));
}
