// Genera las publicaciones de Instagram (1080x1350) a partir de posts.mjs.
// Uso: node content/instagram/render-posts.mjs
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { posts } from "./posts.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const logo = fs.readFileSync(path.join(here, "../../brand/logo-icon.svg"), "utf8");
const logoUri = "data:image/svg+xml;base64," + Buffer.from(logo).toString("base64");

const C = { navy: "#0A3442", teal: "#0E8C82", turq: "#2EC4B6", sand: "#F7F3EA", sun: "#F08A4B", ink: "#10242B" };

const themes = {
  dark: { bg: C.navy, fg: C.sand, accent: C.turq, muted: "rgba(247,243,234,.72)", card: "rgba(247,243,234,.08)" },
  light: { bg: C.sand, fg: C.navy, accent: C.teal, muted: "rgba(10,52,66,.7)", card: "#fff" },
  sun: { bg: C.sun, fg: C.navy, accent: C.navy, muted: "rgba(10,52,66,.78)", card: "rgba(255,255,255,.35)" },
};

const beams = (t) => `
  <svg class="beams" viewBox="0 0 1080 1350" preserveAspectRatio="none">
    <path d="M1080 120 L560 420 L1080 640 Z" fill="${t.accent}" opacity=".10"/>
  </svg>`;

function slideHtml(slide, idx, total) {
  const t = themes[slide.theme ?? "dark"];
  const body = {
    cover: () => `
      ${slide.kicker ? `<div class="kicker">${slide.kicker}</div>` : ""}
      <h1>${slide.title}</h1>
      ${slide.text ? `<p class="lead">${slide.text}</p>` : ""}`,
    list: () => `
      ${slide.kicker ? `<div class="kicker">${slide.kicker}</div>` : ""}
      <h2>${slide.title}</h2>
      <ul>${slide.items.map((i) => `<li><span class="dot"></span><div><b>${i[0]}</b>${i[1] ? `<small>${i[1]}</small>` : ""}</div></li>`).join("")}</ul>`,
    steps: () => `
      ${slide.kicker ? `<div class="kicker">${slide.kicker}</div>` : ""}
      <h2>${slide.title}</h2>
      <ol>${slide.items.map((i, n) => `<li><span class="num">${n + 1}</span><div><b>${i[0]}</b>${i[1] ? `<small>${i[1]}</small>` : ""}</div></li>`).join("")}</ol>`,
    cta: () => `
      <h2>${slide.title}</h2>
      ${slide.text ? `<p class="lead">${slide.text}</p>` : ""}
      <div class="url">formenterahub.vercel.app</div>
      <div class="bio">Enlace en la bio ↑</div>`,
  }[slide.type]();

  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:${t.bg};color:${t.fg};font-family:'Plus Jakarta Sans',sans-serif;position:relative;overflow:hidden}
.beams{position:absolute;inset:0;width:100%;height:100%}
.top{position:absolute;top:72px;left:88px;right:88px;display:flex;align-items:center;justify-content:space-between}
.brand{display:flex;align-items:center;gap:18px;font-size:34px;letter-spacing:-1px}
.brand img{width:64px;height:64px;border-radius:16px;box-shadow:0 0 0 2px ${t === themes.dark ? 'rgba(247,243,234,.25)' : 'transparent'}}
.brand b{font-weight:800;color:${t.accent}}
.page{font-size:26px;font-weight:700;color:${t.muted}}
main{position:absolute;left:88px;right:88px;top:230px;bottom:190px;display:flex;flex-direction:column;justify-content:center}
.kicker{display:inline-block;align-self:flex-start;font-size:28px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:${t.accent};margin-bottom:34px}
h1{font-size:112px;line-height:1.02;letter-spacing:-4px;font-weight:800}
h2{font-size:78px;line-height:1.06;letter-spacing:-2.5px;font-weight:800;margin-bottom:48px}
h1 em,h2 em{font-style:normal;color:${t.accent}}
.lead{font-size:40px;line-height:1.35;margin-top:40px;color:${t.muted};font-weight:500}
ul,ol{list-style:none;display:flex;flex-direction:column;gap:22px}
li{display:flex;gap:26px;align-items:flex-start;background:${t.card};border-radius:28px;padding:26px 30px;font-size:36px;line-height:1.25}
li b{display:block;font-weight:800}
li small{display:block;font-size:28px;color:${t.muted};font-weight:500;margin-top:6px}
.dot{flex:none;width:22px;height:22px;border-radius:50%;background:${t.accent};margin-top:12px}
.num{flex:none;width:58px;height:58px;border-radius:50%;background:${t.accent};color:${t.bg};font-weight:800;font-size:30px;display:flex;align-items:center;justify-content:center}
.url{margin-top:56px;align-self:flex-start;background:${t.accent};color:${t.bg};font-size:44px;font-weight:800;padding:26px 40px;border-radius:999px;letter-spacing:-1px}
.bio{margin-top:26px;font-size:30px;font-weight:700;color:${t.muted}}
.foot{position:absolute;bottom:72px;left:88px;right:88px;display:flex;justify-content:space-between;font-size:26px;font-weight:700;color:${t.muted}}
.next{color:${t.accent}}
</style></head><body>
${beams(t)}
<div class="top"><div class="brand"><img src="${logoUri}"><span>formentera<b>hub</b></span></div>${total > 1 ? `<div class="page">${idx + 1}/${total}</div>` : ""}</div>
<main>${body}</main>
<div class="foot"><span>@formenterahub</span>${idx < total - 1 ? `<span class="next">Desliza →</span>` : `<span>Todo el año</span>`}</div>
</body></html>`;
}

const outDir = path.join(here, "out");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
for (const post of posts) {
  for (const [i, slide] of post.slides.entries()) {
    await page.setContent(slideHtml(slide, i, post.slides.length), { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(outDir, `${post.id}-${i + 1}.png`) });
  }
}
await browser.close();

const md = posts
  .map((p) => `## ${p.id} · ${p.name}\n\nImágenes: ${p.slides.map((_, i) => `\`${p.id}-${i + 1}.png\``).join(", ")}\n\n${p.caption}\n`)
  .join("\n---\n\n");
fs.writeFileSync(path.join(outDir, "textos.md"), `# Publicaciones de lanzamiento (publicar en este orden)\n\n${md}`);
console.log(`ok: ${posts.length} posts`);
