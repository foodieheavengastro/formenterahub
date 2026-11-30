// Genera las publicaciones de Instagram (1080x1350) con la estética de la web.
// Uso: node content/instagram/render-posts.mjs  →  content/instagram/lanzamiento/
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PH, posts } from "./posts.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
const dataUri = (file, type) => `data:${type};base64,` + fs.readFileSync(file).toString("base64");
const logo = dataUri(path.join(root, "public/logo-icon.svg"), "image/svg+xml");
const photo = (key) => dataUri(path.join(root, "public/img", PH[key][0]), "image/webp");

// Paleta de la web (app/globals.css).
const C = { ink: "#1c1b19", mist: "#f4f1ec", stone: "#e9e3da", muted: "#5f5a52", line: "#e6e0d7", clay: "#9a6a43", sand: "#ecc9a2", sky: "#7cc4ec" };
const THEMES = {
  photo: { bg: C.ink, fg: "#fff", em: C.sand, muted: "rgba(255,255,255,.82)", card: "rgba(255,255,255,.14)", num: "#fff", numFg: C.ink, hub: C.sky },
  ink: { bg: C.ink, fg: "#fff", em: C.sand, muted: "rgba(255,255,255,.68)", card: "rgba(255,255,255,.07)", num: C.sand, numFg: C.ink, hub: C.sky },
  mist: { bg: C.mist, fg: C.ink, em: C.clay, muted: C.muted, card: "#fff", num: C.ink, numFg: "#fff", hub: "#0c5a8a" },
  clay: { bg: C.clay, fg: "#fff", em: C.ink, muted: "rgba(255,255,255,.8)", card: "rgba(255,255,255,.14)", num: "#fff", numFg: C.clay, hub: "#fff" },
};
const arrow = (stroke) => `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

function slideHtml(s, idx, total) {
  const t = THEMES[s.type === "photo" ? "photo" : s.theme];
  const kicker = s.kicker ? `<div class="kicker">${s.kicker}</div>` : "";
  const body = {
    photo: () => `${kicker}<h1>${s.title}</h1>${s.text ? `<p class="lead">${s.text}</p>` : ""}`,
    list: () => `${kicker}<h2>${s.title}</h2>
      <ul>${s.items.map((it, n) => `<li>${s.numbered ? `<span class="num">${n + 1}</span>` : `<span class="dot"></span>`}<div><b>${it[0]}</b>${it[1] ? `<small>${it[1]}</small>` : ""}</div></li>`).join("")}</ul>`,
    cta: () => `<h2 class="big">${s.title}</h2>${s.text ? `<p class="lead">${s.text}</p>` : ""}
      <div class="pill"><span>formenterahub.vercel.app</span><span class="circle">${arrow(s.theme === "clay" ? C.clay : C.ink)}</span></div>
      <div class="bio">Enlace en la bio</div>`,
  }[s.type]();

  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:${t.bg};color:${t.fg};font-family:'DM Sans',sans-serif;position:relative;overflow:hidden}
.bgphoto{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,14,12,.55) 0%,rgba(15,14,12,.05) 30%,rgba(15,14,12,.25) 52%,rgba(15,14,12,.88) 100%)}
.top{position:absolute;top:64px;left:80px;right:80px;display:flex;align-items:center;justify-content:space-between;z-index:2}
.brand{display:flex;align-items:center;gap:16px;font-family:'DM Sans';font-weight:700;font-size:36px;letter-spacing:-.6px}
.brand img{width:60px;height:60px;border-radius:16px}
.brand b{color:${t.hub};font-weight:700}
.page{font-weight:600;font-size:24px;padding:10px 20px;border-radius:999px;background:${t.card};${s.type === "photo" ? "backdrop-filter:blur(12px);" : ""}color:${t.fg}}
main{position:absolute;left:80px;right:80px;z-index:2;display:flex;flex-direction:column;${s.type === "photo" ? "bottom:190px" : "top:200px;bottom:190px;justify-content:center"}}
.kicker{font-size:24px;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:${t.muted};margin-bottom:30px}
h1,h2{font-family:'Syne',sans-serif;font-weight:700;letter-spacing:-.03em;text-transform:uppercase}
h1{font-size:104px;line-height:.94}
h2{font-size:70px;line-height:1;margin-bottom:46px}
h2.big{font-size:100px;line-height:.94;margin-bottom:0}
h1 em,h2 em{font-style:normal;color:${t.em}}
.lead{font-size:38px;line-height:1.3;margin-top:34px;color:${t.muted};font-weight:500;max-width:860px}
ul{list-style:none;display:flex;flex-direction:column;gap:18px}
li{display:flex;gap:26px;align-items:center;background:${t.card};${s.theme === "mist" ? `border:2px solid ${C.line};` : ""}border-radius:30px;padding:26px 32px;font-size:36px;line-height:1.2}
li b{display:block;font-weight:700;letter-spacing:-.3px}
li small{display:block;font-size:27px;color:${t.muted};font-weight:500;margin-top:6px}
.dot{flex:none;width:20px;height:20px;border-radius:50%;background:${t.em}}
.num{flex:none;width:64px;height:64px;border-radius:50%;background:${t.num};color:${t.numFg};font-family:'DM Sans';font-weight:700;font-size:30px;display:flex;align-items:center;justify-content:center}
.pill{margin-top:60px;align-self:flex-start;display:flex;align-items:center;gap:26px;background:#fff;color:${C.ink};border-radius:999px;padding:14px 14px 14px 44px;font-size:40px;font-weight:700;letter-spacing:-.5px}
.circle{width:78px;height:78px;border-radius:50%;background:${s.theme === "clay" ? C.sand : C.stone};display:flex;align-items:center;justify-content:center}
.bio{margin-top:24px;font-size:28px;font-weight:600;color:${t.muted}}
.foot{position:absolute;bottom:64px;left:80px;right:80px;display:flex;justify-content:space-between;align-items:center;font-size:26px;font-weight:600;color:${t.muted};z-index:2}
.next{display:flex;align-items:center;gap:12px;color:${t.fg}}
.next i{width:52px;height:52px;border-radius:50%;background:${s.type === "photo" || s.theme !== "mist" ? "#fff" : C.ink};display:flex;align-items:center;justify-content:center}
</style></head><body>
${s.type === "photo" ? `<img class="bgphoto" src="${photo(s.photo)}"><div class="shade"></div>` : ""}
<div class="top"><div class="brand"><img src="${logo}"><span>Formentera<b>Hub</b></span></div>${total > 1 ? `<div class="page">${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</div>` : ""}</div>
<main>${body}</main>
<div class="foot"><span>@formenterahub</span>${idx < total - 1 ? `<span class="next">Desliza <i>${arrow(s.type === "photo" || s.theme !== "mist" ? C.ink : "#fff").replace(/34/g, "24")}</i></span>` : `<span>Todo el año</span>`}</div>
</body></html>`;
}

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
