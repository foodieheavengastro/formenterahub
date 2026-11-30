// Portada de Facebook (1640x624). Uso: node content/facebook/render-cover.mjs → content/facebook/portada.jpg
// Foto: Werner Wilmes (CC BY 2.0), vía Wikimedia Commons.
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
const uri = (f, t) => `data:${t};base64,` + fs.readFileSync(path.join(root, f)).toString("base64");
// En el móvil Facebook recorta los lados: el texto va centrado.
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@800&family=DM+Sans:wght@500;700&display=swap" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1640px;height:624px;position:relative;overflow:hidden;font-family:'DM Sans';color:#fff}
img.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,14,12,.2),rgba(15,14,12,.65))}
main{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
h1{font-family:'Syne';font-weight:800;text-transform:uppercase;letter-spacing:-.03em;font-size:70px;line-height:1}
h1 em{font-style:normal;color:#ecc9a2}
p{font-size:30px;font-weight:500;margin-top:22px;opacity:.92}
</style></head><body><img class="bg" src="${uri("public/img/photo-f124923756-2400.webp", "image/webp")}"><div class="shade"></div>
<main><h1>Formentera, <em>al día.</em></h1><p>Playas según el viento · Planes · Trabajo de temporada</p></main></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1640, height: 624 } });
await p.setContent(html, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: path.join(here, "portada.jpg"), type: "jpeg", quality: 90 });
await b.close();
