import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { askJSON } from "@/lib/ai";
import { campaigns } from "@/lib/campaigns";
import { pipelineTypes } from "@/lib/job-spec";
import { contentItemSchema, list, mutate, newId, now } from "@/lib/store";
import { aiErrorResponse } from "../../_lib/ai-error";

const DALIL_FILE = path.resolve(process.cwd(), "..", "..", "shared", "data", "dalil-bank.json");

const bodySchema = z.object({
  campaign_tag: z
    .string()
    .nullable()
    .default(null)
    .refine((t) => t === null || campaigns.some((c) => c.tag === t), "Kampanye tidak dikenal."),
  pipeline: z.enum(pipelineTypes),
});

const draftSchema = z.object({
  title: z.string().min(1).max(120),
  hook_3sec: z.string().min(1).max(120),
  script_points: z.array(z.string()).min(3).max(8),
  caption: z.string().max(2200),
  dalil_id: z.string().nullable(),
});

type Dalil = { id: string; source: string; translation_id?: string; verified?: boolean };

export async function POST(request: Request, ctx: RouteContext<"/api/viral/[id]/remix">) {
  const { id } = await ctx.params;
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid." }, { status: 400 });

  const video = (await list("viral-videos")).find((v) => v.id === id);
  if (!video) return Response.json({ error: "Referensi tidak ditemukan." }, { status: 404 });

  const { campaign_tag, pipeline } = parsed.data;
  const campaign = campaigns.find((c) => c.tag === campaign_tag);
  const dalil = (JSON.parse(await readFile(DALIL_FILE, "utf8")) as Dalil[]).filter((d) => d.verified === true);

  const system = `Kamu penulis konten video pendek untuk Rumah Pelopor Indonesia (RPI), lembaga filantropi & dakwah.
Tugas: remix pola sebuah video referensi menjadi ide konten BARU milik RPI. Ambil polanya (struktur hook, ritme), jangan menyalin kalimatnya.
Aturan wajib:
- Dalil: HANYA boleh memakai entri dari daftar dalil terverifikasi di bawah, disebut dengan id-nya di "dalil_id". Jangan mengutip ayat/hadits lain dalam bentuk apa pun.${dalil.length ? "" : " Daftar saat ini KOSONG, jadi dalil_id harus null dan jangan sebut ayat/hadits sama sekali."}
- Dignified storytelling: tidak mengeksploitasi kesedihan dhuafa/yatim (no poverty porn); fokus semangat, harapan, dampak nyata. Lansia: muliakan kemandirian, bukan rasa kasihan.
- Hook 3 detik: menarik dan relatable, tapi jujur dan sesuai isi. Tanpa clickbait menyesatkan. Maksimal 120 karakter.
- Bahasa Indonesia yang hangat dan ringkas.
Format JSON: {"title": string, "hook_3sec": string (<=120 karakter), "script_points": string[] (3-8 poin naskah), "caption": string, "dalil_id": string | null}

Dalil terverifikasi:
${dalil.length ? dalil.map((d) => `- ${d.id}: ${d.source} — ${d.translation_id ?? ""}`).join("\n") : "(kosong)"}`;

  const user = [
    `Format/pipeline tujuan: ${pipeline}`,
    campaign ? `Kampanye: ${campaign.name} (nada: ${campaign.tone})` : "Kampanye: tidak ada (konten dakwah/retensi, tanpa hard-selling donasi)",
    `Referensi (${video.platform}, akun ${video.account || "-"}, views ${video.views ?? "?"}):`,
    `Caption: ${video.caption || "-"}`,
    `Transkrip: ${video.transcript || "-"}`,
    `Catatan tim: ${video.notes || "-"}`,
    video.hook_text ? `Hook referensi (hasil bedah): ${video.hook_text}` : "",
    video.pacing ? `Pacing referensi: ${video.pacing}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  let draft: z.infer<typeof draftSchema>;
  try {
    draft = await askJSON(system, user, draftSchema, 2000);
  } catch (err) {
    return aiErrorResponse(err, "membuat remix");
  }

  const stamp = now();
  const item = contentItemSchema.parse({
    id: newId(),
    title: draft.title,
    campaign_tag,
    pipeline,
    status: "IDEA",
    hook_3sec: draft.hook_3sec,
    script_points: draft.script_points,
    caption: draft.caption,
    reference_video_id: video.id,
    // Never trust a dalil id the model made up.
    dalil_id: dalil.some((d) => d.id === draft.dalil_id) ? draft.dalil_id : null,
    source: "remix",
    created_at: stamp,
    updated_at: stamp,
  });
  await mutate("content-items", (rows) => {
    rows.push(item);
  });
  return Response.json({ item }, { status: 201 });
}
