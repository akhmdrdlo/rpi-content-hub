// Self-check for the asset path validator. Run: npm run check:assets -w web-planner
import assert from "node:assert/strict";
import path from "node:path";
import { resolveAssetPath } from "../src/app/api/assets/_lib/asset-path.ts";

const root = path.resolve("/srv/public");

assert.equal(resolveAssetPath("media/foto.jpg", root), path.join(root, "media", "foto.jpg"));
assert.equal(resolveAssetPath("sfx/pop.mp3", root), path.join(root, "sfx", "pop.mp3"));
assert.ok(resolveAssetPath("media/FOTO.JPG", root), "extension check is case-insensitive");

for (const bad of [
  "",
  "../../package.json",
  "media/../../package.json",
  "media/../../../etc/x.jpg",
  "media/../logo/../../x.png",
  "/etc/passwd.jpg",
  "C:/Windows/x.jpg",
  "media\\..\\..\\x.jpg",
  "media/x.jpg\0.png",
  "media/x.svg",
  "media/x.json",
  "media/x.html",
  "foto.jpg",
  "other/x.jpg",
  "media",
  "a".repeat(400) + ".jpg",
]) {
  assert.equal(resolveAssetPath(bad, root), null, `should reject ${JSON.stringify(bad.slice(0, 40))}`);
}

console.log("check-asset-path: ok");
