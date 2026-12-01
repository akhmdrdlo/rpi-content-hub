import { z } from "zod";
import { askJSON } from "@/lib/ai";
import { list, mutate } from "@/lib/store";
import { aiErrorResponse } from "../../_lib/ai-error";

const analysisSchema = z.object({
  hook_visual: z.string(),
  hook_text: z.string(),
  pacing: z.string(),
  why_it_works: z.string(),
  remix_angles: z.array(z.string()).min(1).max(5),
});

const SYSTEM = `Kamu analis konten video pendek untuk Rumah Pelopor Indonesia (lembaga filantropi & dakwah).
Kamu TIDAK melihat videonya. Kamu hanya membaca teks: caption, transkrip, dan catatan tim.
Jadi untuk hook_visual (3 detik pertama), tulis dugaan yang masuk akal dari teks dan katakan terang-terangan bahwa itu dugaan
(mis. "Kemungkinan dibuka dengan ..."). Jangan mengarang detail visual yang tidak didukung teks.
Bahasa Indonesia, ringkas, praktis.
Format JSON:
{"hook_visual": string, "hook_text": string (kalimat/teks pembuka yang menahan scroll), "pacing": string,
 "why_it_works": string, "remix_angles": string[] (2-5 sudut remix untuk RPI, jujur, tanpa clickbait, tanpa eksploitasi kesedihan)}`;

export async function POST(_request: Request, ctx: RouteContext<"/api/viral/[id]/deconstruct">) {
  const { id } = await ctx.params;
  const video = (await list("viral-videos")).find((v) => v.id === id);
  if (!video) return Response.json({ error: "Referensi tidak ditemukan." }, { status: 404 });
  if (!video.caption && !video.transcript && !video.notes)
    return Response.json({ error: "Isi caption, transkrip, atau catatan dulu supaya ada teks yang bisa dibedah." }, { status: 400 });

  let analysis: z.infer<typeof analysisSchema>;
  try {
    analysis = await askJSON(
      SYSTEM,
      [
        `Platform: ${video.platform}`,
        `Akun: ${video.account || "-"}`,
        `Views: ${video.views ?? "tidak diketahui"}`,
        `Caption:\n${video.caption || "-"}`,
        `Transkrip:\n${video.transcript || "-"}`,
        `Catatan tim:\n${video.notes || "-"}`,
      ].join("\n\n"),
      analysisSchema,
      1500,
    );
  } catch (err) {
    return aiErrorResponse(err, "membedah hook");
  }

  // why_it_works/remix_angles persist only once viralVideoSchema in lib/store.ts has those fields; zod strips them otherwise.
  const saved = await mutate("viral-videos", (rows) => {
    const row = rows.find((r) => r.id === id);
    if (row) Object.assign(row, analysis);
    return row;
  });
  return Response.json({ video: saved ?? video, analysis });
}
