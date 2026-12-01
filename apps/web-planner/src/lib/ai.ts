import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import { listDalil } from "./dalil-store";
import type { VerifiedDalil } from "./prompts";

export const AI_MODEL = "claude-haiku-5-5";

export const AI_NOT_CONFIGURED_MESSAGE =
  "Fitur AI belum aktif: ANTHROPIC_API_KEY belum diisi. Salin apps/web-planner/.env.example menjadi .env.local, isi kuncinya, lalu jalankan ulang server.";

/** Verified dalil only, read fresh per request so a human verification takes effect without a rebuild. */
export async function loadVerifiedDalil(): Promise<VerifiedDalil[]> {
  const raw = await listDalil();
  return raw
    .filter((d) => d.verified === true)
    .map(({ id, source, translation_id }) => ({ id, source, translation_id }));
}

export class AiNotConfiguredError extends Error {
  constructor() {
    super(AI_NOT_CONFIGURED_MESSAGE);
  }
}

export function client() {
  if (!process.env.ANTHROPIC_API_KEY) throw new AiNotConfiguredError();
  return new Anthropic();
}

/** Ask Haiku for JSON constrained by structured outputs, then validated with zod. Throws on invalid output. */
export async function askJSON<T>(system: string, user: string, schema: z.ZodType<T>, maxTokens = 16000): Promise<T> {
  const res = await client().messages.parse({
    model: AI_MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
    output_config: { format: zodOutputFormat(schema) },
  });
  if (res.stop_reason === "refusal") throw new Error("Model menolak permintaan ini.");
  if (res.parsed_output == null) throw new Error(`Output AI tidak valid (stop_reason: ${res.stop_reason}).`);
  return res.parsed_output as T;
}

/**
 * Stream plain text from Haiku as a byte stream for a Response body.
 * Awaits the HTTP connection first, so auth/validation errors throw here (and can become a proper status code)
 * instead of failing after a 200 has been sent.
 */
export async function streamText(system: string, user: string, maxTokens = 4000): Promise<ReadableStream<Uint8Array>> {
  const events = await client().messages.create({
    model: AI_MODEL,
    max_tokens: maxTokens,
    output_config: { effort: "low" }, // short copywriting; keeps the pause before the first token small
    system,
    messages: [{ role: "user", content: user }],
    stream: true,
  });
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        for await (const event of events) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
    cancel() {
      events.controller.abort();
    },
  });
}

/** Map AI errors to a JSON Response. Never echoes keys or raw upstream bodies. */
export function aiErrorResponse(err: unknown) {
  if (err instanceof AiNotConfiguredError) return Response.json({ error: err.message }, { status: 503 });
  if (err instanceof Anthropic.AuthenticationError)
    return Response.json({ error: "ANTHROPIC_API_KEY ditolak. Periksa kembali kunci di .env.local." }, { status: 503 });
  if (err instanceof Anthropic.RateLimitError)
    return Response.json({ error: "Kuota AI sedang penuh. Coba lagi sebentar lagi." }, { status: 429 });
  if (err instanceof Anthropic.APIError)
    return Response.json({ error: `Layanan AI sedang bermasalah (${err.status ?? "jaringan"}). Coba lagi.` }, { status: 502 });
  console.error("AI request failed:", err instanceof Error ? err.message : err);
  return Response.json({ error: "Gagal membuat hasil AI. Coba lagi." }, { status: 500 });
}
