import { z } from "zod";
import { aiErrorResponse, loadVerifiedDalil, streamText } from "@/lib/ai";
import { listCampaigns } from "@/lib/campaigns-store";
import { pipelineTypes } from "@/lib/job-spec";
import { captionSystemPrompt, frameworkIds } from "@/lib/prompts";

const inputSchema = z.object({
  context: z.string().trim().min(10, "Ceritakan konteksnya minimal satu kalimat.").max(4000),
  campaign_tag: z.string().min(1).nullable(),
  pipeline: z.enum(pipelineTypes),
  framework: z.enum(frameworkIds),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body harus berupa JSON yang valid." }, { status: 400 });
  }
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Permintaan tidak valid.", issues: parsed.error.issues }, { status: 400 });
  const input = parsed.data;

  try {
    const [dalil, campaigns] = await Promise.all([loadVerifiedDalil(), listCampaigns()]);
    const campaign = campaigns.find((c) => c.tag === input.campaign_tag);
    const user = [
      `Kampanye: ${campaign ? `${campaign.name} (nada: ${campaign.tone})` : "tanpa kampanye khusus"}`,
      `Pipeline video: ${input.pipeline}`,
      `Konteks & poin kunci:\n${input.context}`,
    ].join("\n\n");
    const stream = await streamText(captionSystemPrompt(dalil, input.framework), user);
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (err) {
    return aiErrorResponse(err);
  }
}
