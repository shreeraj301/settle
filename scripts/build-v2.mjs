import { copyFile, mkdir, rm } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const out = new URL("dist-v2/", root);

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

// Keep the offline download and the hosted app byte-for-byte identical.
for (const [source, target] of [
  ["settle.html", "index.html"],
  ["public/settle-card.png", "settle-card.png"],
  ["public/favicon.svg", "favicon.svg"],
  ["public/robots.txt", "robots.txt"],
  ["public/sitemap.xml", "sitemap.xml"],
]) {
  await copyFile(new URL(source, root), new URL(target, out));
}
