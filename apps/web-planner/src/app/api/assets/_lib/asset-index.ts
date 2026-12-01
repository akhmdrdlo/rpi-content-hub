import "server-only";
import { readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import defaultAssets from "../../../../../../../shared/data/asset-index.json";
import { ASSET_FOLDERS, kindOf, PUBLIC_DIR } from "./asset-path";

const INDEX_FILE = path.resolve(process.cwd(), "..", "..", "shared", "data", "asset-index.json");

export const tagSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Tag harus huruf kecil-dengan-strip.").max(40);

export const assetSchema = z.looseObject({
  path: z.string(),
  kind: z.enum(["image", "audio", "video"]),
  tags: z.array(z.string()).default([]),
  source: z.string().optional(),
  credit: z.string().optional(),
});
export type Asset = z.infer<typeof assetSchema>;

export async function readIndex(): Promise<Asset[]> {
  try {
    return z.array(assetSchema).parse(JSON.parse(await readFile(INDEX_FILE, "utf8")));
  } catch {
    return z.array(assetSchema).parse(defaultAssets);
  }
}

let queue: Promise<unknown> = Promise.resolve();

/** Serialized read-modify-write with atomic replace, same pattern as lib/store.ts. */
export function mutateIndex<T>(fn: (rows: Asset[]) => T): Promise<T> {
  const run = queue.then(async () => {
    const rows = await readIndex();
    const result = fn(rows);
    await writeFile(`${INDEX_FILE}.tmp`, JSON.stringify(rows, null, 2) + "\n");
    await rename(`${INDEX_FILE}.tmp`, INDEX_FILE);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

/** Files in public/{media,logo,bgm,sfx} that are not in the index yet. Top level of each folder only. */
export async function scanUnindexed() {
  const indexed = new Set((await readIndex()).map((a) => a.path));
  const found = await Promise.all(
    ASSET_FOLDERS.map(async (folder) => {
      const entries = await readdir(path.join(PUBLIC_DIR, folder), { withFileTypes: true }).catch(() => []);
      return entries.filter((e) => e.isFile()).map((e) => `${folder}/${e.name}`);
    }),
  );
  return found
    .flat()
    .filter((p) => kindOf(p) && !indexed.has(p))
    .map((p) => ({ path: p, kind: kindOf(p)! }));
}
