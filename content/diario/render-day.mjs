// Genera el contenido diario de Instagram: historias (1080x1920) y un reel (mp4 vertical).
// Uso: node content/diario/render-day.mjs 2026-12-04
// Lee content/diario/<fecha>/dia.mjs (export const stories = [...], reel = [...]) y deja los PNG y el MP4 en esa carpeta.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PH } from "../instagram/posts.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
const day = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? "")) throw new Error("Uso: node content/diario/render-day.mjs AAAA-MM-DD");
const dir = path.join(here, day);
const spec = await import(pathToFileURL(path.join(dir, "dia.mjs")).href);

const dataUri = (file, type) => `data:${type};base64,` + fs.readFileSync(file).toString("base64");
const logo = dataUri(path.join(root, "public/logo-icon.svg"), "image/svg+xml");
const photo = (key) => dataUri(path.join(root, "public/img", PH[key][0]), "image/webp");

const C = { ink: "#1c1b19", mist: "#f4f1ec", muted: "#5f5a52", line: "#e6e0d7", clay: "#9a6a43", sand: "#ecc9a2", sky: "#7cc4ec" };
const THEMES = {
  photo: { bg: C.ink, fg: "#fff", em: C.sand, muted: "rgba(255,255,255,.85)", card: "rgba(20,19,17,.55)", hub: C.sky },
  ink: { bg: C.ink, fg: "#fff", em: C.sand, muted: "rgba(255,255,255,.7)", card: "rgba(255,255,255,.08)", hub: C.sky },
  mist: { bg: C.mist, fg: C.ink, em: C.clay, muted: C.muted, card: "#fff", hub: "#0c5a8a" },
  clay: { bg: C.clay, fg: "#fff", em: C.ink, muted: "rgba(255,255,255,.85)", card: "rgba(255,255,255,.15)", hub: "#fff" },
};

/** s: { theme, photo?, kicker?, title, text?, items?: [[título, detalle]], cta? } */
function storyHtml(s) {
  const t = THEMES[s.photo ? "photo" : s.theme ?? "ink"];
  const items = s.items
    ? `<ul>${s.items.map(([a, b]) => `<li><b>${a}</b>${b ? `<small>${b}</small>` : ""}</li>`).join("")}</ul>`
    : "";
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1920px;background:${t.bg};color:${t.fg};font-family:'DM Sans',sans-serif;position:relative;overflow:hidden}
.bgphoto{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,14,12,.6) 0%,rgba(15,14,12,.1) 25%,rgba(15,14,12,.35) 50%,rgba(15,14,12,.9) 100%)}
.top{position:absolute;top:150px;left:80px;right:80px;display:flex;align-items:center;gap:16px;font-weight:700;font-size:38px;letter-spacing:-.6px;z-index:2}
.top img{width:64px;height:64px;border-radius:16px}
.top b{color:${t.hub}}
main{position:absolute;left:80px;right:80px;bottom:300px;z-index:2;display:flex;flex-direction:column}
.kicker{font-size:28px;font-weight:700;letter-spacing:6px;text-transform:uppercase;color:${t.muted};margin-bottom:30px}
h1{font-family:'Syne',sans-serif;font-weight:700;letter-spacing:-.03em;text-transform:uppercase;font-size:${s.items ? 84 : 112}px;line-height:.95}
h1 em{font-style:normal;color:${t.em}}
.lead{font-size:40px;line-height:1.3;margin-top:34px;color:${t.muted};font-weight:500}
ul{list-style:none;display:flex;flex-direction:column;gap:18px;margin-top:48px}
li{background:${t.card};${s.theme === "mist" ? `border:2px solid ${C.line};` : ""}${s.photo ? "backdrop-filter:blur(14px);" : ""}border-radius:30px;padding:26px 34px;font-size:38px;line-height:1.2}
li b{display:block;font-weight:700;letter-spacing:-.3px}
li small{display:block;font-size:29px;color:${t.muted};font-weight:500;margin-top:6px}
.cta{margin-top:56px;align-self:flex-start;background:#fff;color:${C.ink};border-radius:999px;padding:24px 44px;font-size:40px;font-weight:700}
.foot{position:absolute;bottom:150px;left:80px;right:80px;font-size:28px;font-weight:600;color:${t.muted};z-index:2}
</style></head><body>
${s.photo ? `<img class="bgphoto" src="${photo(s.photo)}"><div class="shade"></div>` : ""}
<div class="top"><img src="${logo}"><span>Formentera<b>Hub</b></span></div>
<main>${s.kicker ? `<div class="kicker">${s.kicker}</div>` : ""}<h1>${s.title}</h1>${s.text ? `<p class="lead">${s.text}</p>` : ""}${items}${s.cta ? `<div class="cta">${s.cta}</div>` : ""}</main>
<div class="foot">${s.foot ?? "formenterahub.vercel.app"}</div>
</body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
async function render(list, prefix) {
  const files = [];
  for (const [i, s] of list.entries()) {
    await page.setContent(storyHtml(s), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const file = path.join(dir, `${prefix}-${i + 1}.png`);
    await page.screenshot({ path: file });
    files.push(file);
  }
  return files;
}
const storyFiles = await render(spec.stories ?? [], "historia");
const reelFiles = spec.reel ? await render(spec.reel, "reel-frame") : [];
await browser.close();

// Reel: cada fotograma 3 s con un zoom lento y fundido entre ellos.
if (reelFiles.length) {
  const secs = 3, fade = 0.5, fps = 30;
  const args = ["-y"];
  for (const f of reelFiles) args.push("-i", f); // una imagen; zoompan la alarga a `secs`
  const zoom = reelFiles.map((_, i) =>
    `[${i}:v]scale=1188:2112,zoompan=z='min(zoom+0.0008,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${secs * fps}:s=1080x1920:fps=${fps},setsar=1[v${i}]`);
  let last = "v0", chain = [];
  for (let i = 1; i < reelFiles.length; i++) {
    const out = `x${i}`;
    chain.push(`[${last}][v${i}]xfade=transition=fade:duration=${fade}:offset=${(secs - fade) * i}[${out}]`);
    last = out;
  }
  args.push("-filter_complex", [...zoom, ...chain].join(";"), "-map", `[${last}]`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", String(fps), path.join(dir, "reel.mp4"));
  execFileSync("ffmpeg", args, { stdio: "ignore" });
  for (const f of reelFiles) fs.rmSync(f);
}
console.log(`ok: ${storyFiles.length} historias${reelFiles.length ? " + reel.mp4" : ""} en ${dir}`);
