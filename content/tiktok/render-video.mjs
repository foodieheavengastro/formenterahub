// Vídeo de TikTok (1080x1920, 30 fps): «se busca gente para la temporada en Formentera».
// Uso: node content/tiktok/render-video.mjs  →  content/tiktok/trabajo-temporada.mp4
// Cada fotograma se pinta con render(t) y se captura con Playwright; ffmpeg monta el MP4.
// Los textos quedan fuera de las zonas que tapa la interfaz de TikTok (abajo ~400 px, derecha ~160 px).
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
const dataUri = (file, type) => `data:${type};base64,` + fs.readFileSync(file).toString("base64");
const logo = dataUri(path.join(root, "public/logo-icon.svg"), "image/svg+xml");
const img = (f) => dataUri(path.join(root, "public/img", f), "image/webp");

// Fotos (Wikimedia Commons): el crédito va en el texto de la publicación.
export const PHOTOS = {
  port: ["photo-f147948375.webp", "Ana Ulin", "CC BY-SA 2.0"],
  bike: ["photo-f147948326.webp", "Ana Ulin", "CC BY-SA 2.0"],
  sunset: ["photo-f104761038.webp", "Beni Marull", "CC BY-SA 4.0"],
};

const FPS = 30;
const DURATION = 18;
const C = { ink: "#1c1b19", mist: "#f4f1ec", clay: "#9a6a43", sand: "#ecc9a2", sky: "#7cc4ec" };

// Escenas: [inicio, fin]. Cada elemento .a entra en data-in (segundos desde el inicio de su escena).
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1920px;overflow:hidden;background:${C.ink};font-family:'DM Sans',sans-serif;color:#fff;position:relative}
.scene{position:absolute;inset:0;opacity:0;overflow:hidden}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 45%}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,14,12,.7) 0%,rgba(15,14,12,.15) 28%,rgba(15,14,12,.35) 50%,rgba(15,14,12,.9) 80%,rgba(15,14,12,.95) 100%)}
.ink{background:${C.ink}} .clay{background:${C.clay}}
main{position:absolute;left:84px;right:170px;top:330px;bottom:420px;display:flex;flex-direction:column;justify-content:flex-end}
main.center{justify-content:center}
.kicker{font-size:34px;font-weight:700;letter-spacing:6px;text-transform:uppercase;color:rgba(255,255,255,.8);margin-bottom:36px}
h1{font-family:'Syne',sans-serif;font-weight:800;text-transform:uppercase;letter-spacing:-.03em;font-size:72px;line-height:1}
h1 em{font-style:normal;color:${C.sand}}
.clay h1 em{color:${C.ink}}
.lead{font-size:46px;line-height:1.28;font-weight:500;color:rgba(255,255,255,.88);margin-top:40px}
.pills{display:flex;flex-wrap:wrap;gap:18px;margin-top:48px}
.pill{font-size:42px;font-weight:700;padding:18px 32px;border-radius:999px;background:rgba(255,255,255,.16);backdrop-filter:blur(10px)}
.steps{display:flex;flex-direction:column;gap:24px;margin-top:56px}
.step{display:flex;gap:30px;align-items:center;background:rgba(255,255,255,.08);border-radius:36px;padding:34px 36px}
.step b{display:block;font-size:48px;letter-spacing:-.5px}
.step small{display:block;font-size:34px;color:rgba(255,255,255,.7);margin-top:8px;font-weight:500}
.num{flex:none;width:84px;height:84px;border-radius:50%;background:${C.sand};color:${C.ink};font-weight:700;font-size:40px;display:flex;align-items:center;justify-content:center}
.url{margin-top:64px;align-self:flex-start;background:#fff;color:${C.ink};border-radius:999px;padding:26px 44px;font-size:44px;font-weight:700;letter-spacing:-.5px}
.top{position:absolute;top:120px;left:84px;display:flex;align-items:center;gap:20px;font-weight:700;font-size:44px;letter-spacing:-.6px;z-index:5}
.top img{width:76px;height:76px;border-radius:20px}
.top b{color:${C.sky}}
.a{opacity:0}
</style></head><body>

<section class="scene" data-start="0" data-end="3.4">
  <img class="bg" src="${img(PHOTOS.port[0])}"><div class="shade"></div>
  <main>
    <div class="kicker a" data-in=".2">Temporada 2027</div>
    <h1 class="a" data-in=".45">¿Quieres<br>trabajar en<br><em>Formentera?</em></h1>
  </main>
</section>

<section class="scene" data-start="3.4" data-end="7">
  <img class="bg" src="${img(PHOTOS.bike[0])}"><div class="shade"></div>
  <main>
    <h1 class="a" data-in=".15">Ya hay<br>negocios<br><em>buscando<br>personal</em></h1>
    <div class="pills">
      <span class="pill a" data-in=".7">Camarero/a</span><span class="pill a" data-in=".85">Cocina</span>
      <span class="pill a" data-in="1">Barra</span><span class="pill a" data-in="1.15">Recepción</span>
      <span class="pill a" data-in="1.3">Limpieza</span><span class="pill a" data-in="1.45">Tiendas</span>
    </div>
  </main>
</section>

<section class="scene ink" data-start="7" data-end="11.6">
  <main class="center">
    <div class="kicker a" data-in=".1">Así funciona</div>
    <h1 class="a" data-in=".25">Tres<br><em>pasos</em></h1>
    <div class="steps">
      <div class="step a" data-in=".8"><span class="num">1</span><div><b>Deja tu perfil</b><small>2 minutos: puestos, idiomas, fechas y CV</small></div></div>
      <div class="step a" data-in="1.6"><span class="num">2</span><div><b>Te avisamos</b><small>Cuando un negocio busca alguien como tú</small></div></div>
      <div class="step a" data-in="2.4"><span class="num">3</span><div><b>Hablas con el negocio</b><small>Directamente, sin intermediarios</small></div></div>
    </div>
  </main>
</section>

<section class="scene" data-start="11.6" data-end="14.6">
  <img class="bg" src="${img(PHOTOS.sunset[0])}"><div class="shade"></div>
  <main>
    <h1 class="a" data-in=".15">¿Necesitas<br><em>alojamiento?</em></h1>
    <p class="lead a" data-in=".6">Dínoslo al apuntarte: hay negocios que lo ofrecen.</p>
  </main>
</section>

<section class="scene clay" data-start="14.6" data-end="${DURATION}">
  <main class="center">
    <h1 class="a" data-in=".15">Apúntate<br><em>gratis.</em></h1>
    <p class="lead a" data-in=".5">2 minutos. Te avisamos cuando haya un puesto para ti.</p>
    <div class="url a" data-in=".9">formenterahub.vercel.app/trabajo</div>
  </main>
</section>

<div class="top"><img src="${logo}"><span>Formentera<b>Hub</b></span></div>

<script>
const ease = (x) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
const FADE = .35;
window.render = (t) => {
  for (const s of document.querySelectorAll(".scene")) {
    const a = +s.dataset.start, b = +s.dataset.end, last = b >= ${DURATION};
    const vis = Math.min(ease((t - a) / FADE), last ? 1 : 1 - ease((t - (b - FADE)) / FADE));
    s.style.opacity = t < a || t > b ? 0 : vis;
    const bg = s.querySelector(".bg");
    if (bg) bg.style.transform = "scale(" + (1.04 + .1 * Math.min(Math.max((t - a) / (b - a), 0), 1)) + ")";
    for (const el of s.querySelectorAll(".a")) {
      const p = ease((t - a - +el.dataset.in) / .55);
      el.style.opacity = p;
      el.style.transform = "translateY(" + (1 - p) * 60 + "px)";
    }
  }
};
</script></body></html>`;

const frames = fs.mkdtempSync(path.join(os.tmpdir(), "fh-tiktok-"));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const total = FPS * DURATION;
for (let i = 0; i < total; i++) {
  await page.evaluate((t) => window.render(t), i / FPS);
  await page.screenshot({ path: path.join(frames, `${String(i).padStart(4, "0")}.jpg`), type: "jpeg", quality: 92 });
}
await browser.close();

const out = path.join(here, "trabajo-temporada.mp4");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(frames, "%04d.jpg"),
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "slow", "-movflags", "+faststart", out]);
fs.rmSync(frames, { recursive: true, force: true });
console.log("OK", out);
