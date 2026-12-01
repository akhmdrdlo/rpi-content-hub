import "server-only";
import { AiNotConfiguredError } from "@/lib/ai";

/** 503 when the key is missing, 502 for model/validation failures. Never echoes the raw error (may hold request details). */
export function aiErrorResponse(err: unknown, what: string) {
  if (err instanceof AiNotConfiguredError) return Response.json({ error: err.message }, { status: 503 });
  console.error(`[viral] ${what} gagal:`, err instanceof Error ? err.name : "unknown");
  return Response.json({ error: `AI gagal ${what}. Coba lagi sebentar.` }, { status: 502 });
}
