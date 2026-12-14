// Genera las publicaciones de Instagram (1080x1350) con la estética de la web.
// Uso: node content/instagram/render-posts.mjs  →  content/instagram/lanzamiento/
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { posts } from "./posts.mjs";
import { slideHtml } from "./slide-html.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

const outDir = path.join(here, "lanzamiento");
fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) fs.rmSync(path.join(outDir, f), { force: true });
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
for (const post of posts) {
  for (const [i, slide] of post.slides.entries()) {
    await page.setContent(slideHtml(slide, i, post.slides.length), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(outDir, `${post.id}-${i + 1}.png`) });
  }
}
await browser.close();

const md = posts
  .map((p) => `## ${p.id} · ${p.name}\n\nImágenes: ${p.slides.map((_, i) => `\`${p.id}-${i + 1}.png\``).join(", ")}\n\n${p.caption}\n`)
  .join("\n---\n\n");
fs.writeFileSync(path.join(outDir, "textos.md"), `# Publicaciones de lanzamiento (publicar en este orden)\n\n${md}`);
console.log(`ok: ${posts.length} posts`);
