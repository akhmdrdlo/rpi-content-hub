import "server-only";
import { readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import defaultDalil from "../../../../shared/data/dalil-bank.json";
import { getSupabaseAdmin } from "./supabase";

const FILE = path.resolve(process.cwd(), "../../shared/data/dalil-bank.json");

export const dalilEntrySchema = z.object({
  id: z.string().min(2),
  category: z.array(z.string()).default([]),
  source: z.string().min(2),
  arabic: z.string().optional(),
  translation_id: z.string().min(5),
  verified: z.boolean().default(false),
  verified_by: z.string().nullable().default(null),
  note: z.string().optional(),
});

export type DalilEntry = z.infer<typeof dalilEntrySchema>;

let queue: Promise<unknown> = Promise.resolve();

export async function listDalil(): Promise<DalilEntry[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb.from("dalil_bank").select("*").order("id", { ascending: true });
    if (!error && data && data.length > 0) {
      return z.array(dalilEntrySchema).parse(
        data.map((r) => ({
          ...r,
          arabic: r.arabic ?? undefined,
          note: r.note ?? undefined,
        })),
      );
    }
    if (error) console.warn("[dalil] Supabase fallback:", error.message);
  }
  try {
    const raw = JSON.parse(await readFile(FILE, "utf8"));
    return z.array(dalilEntrySchema).parse(raw);
  } catch {
    return z.array(dalilEntrySchema).parse(defaultDalil);
  }
}

export function mutateDalil<T>(fn: (rows: DalilEntry[]) => T): Promise<T> {
  const run = queue.then(async () => {
    const sb = getSupabaseAdmin();
    if (sb) {
      const rows = await listDalil();
      const res = fn(rows);
      if (rows.length > 0) {
        const { error } = await sb.from("dalil_bank").upsert(
          rows.map((d) => ({
            id: d.id,
            category: d.category,
            source: d.source,
            arabic: d.arabic ?? null,
            translation_id: d.translation_id,
            verified: d.verified,
            verified_by: d.verified_by ?? null,
            note: d.note ?? null,
          })),
          { onConflict: "id" },
        );
        if (error) throw new Error(`Supabase upsert dalil_bank: ${error.message}`);
      }
      return res;
    }

    const rows = await listDalil();
    const res = fn(rows);
    await writeFile(`${FILE}.tmp`, JSON.stringify(rows, null, 2) + "\n");
    await rename(`${FILE}.tmp`, FILE);
    return res;
  });
  queue = run.catch(() => {});
  return run;
}
