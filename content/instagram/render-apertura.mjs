// Publicación de apertura de la web (14-12-2026): carrusel con capturas reales de formenterahub.vercel.app.
// Uso: node content/instagram/render-apertura.mjs  →  content/instagram/apertura/
// Las capturas están en apertura/src (móvil, sacadas de la web publicada).
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PH } from "./posts.mjs";
import { dataUri, slideHtml } from "./slide-html.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, "apertura");
const shot = (f) => dataUri(path.join(outDir, "src", f), "image/png");
const tags = "#formentera #formenteraisland #illesbalears #formenteralovers";

const post = {
  id: "apertura",
  slides: [
    { type: "photo", photo: "barbariaSunset", kicker: "Ya está abierta", title: "La web,<br><em>abierta.</em>", text: "FormenteraHub ya funciona. Entra desde el móvil y guárdala." },
    { type: "shot", theme: "mist", kicker: "La playa de hoy", title: "La playa,<br><em>según el viento.</em>", img: shot("hero.png") },
    { type: "shot", theme: "mist", kicker: "Esta Navidad", title: "Toda la agenda<br><em>de la isla.</em>", img: shot("agenda.png") },
    { type: "shot", theme: "mist", frame: "card", kicker: "Dónde comer", title: "Abierto ahora,<br><em>con horario real.</em>", img: shot("abierto.png") },
    { type: "cta", theme: "ink", title: "Entra y<br><em>guárdala.</em>", text: "Gratis, sin registrarte y todo el año." },
  ],
  caption: `¡La web ya está abierta! 🎉

FormenteraHub ya funciona. Entra desde el móvil y tendrás lo útil de Formentera en un solo sitio:

🏖️ La playa de hoy, según el viento de ahora
🎄 La agenda de Navidad: Mercat de Nadal, conciertos, Papá Noel…
🍽️ Dónde comer, con su horario real: si está abierto ahora o a qué hora abre
📰 Las noticias de la isla, al día
💼 Trabajo para la temporada 2027

¿Organizas algo en la isla? Publica tu evento gratis desde la web.

👉 Enlace en la bio: formenterahub.vercel.app

📷 ${PH.barbariaSunset[1]} (${PH.barbariaSunset[2]}), vía Wikimedia Commons.

${tags} #navidadformentera #vivirenformentera`,
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
for (const [i, slide] of post.slides.entries()) {
  await page.setContent(slideHtml(slide, i, post.slides.length), { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(outDir, `apertura-${i + 1}.png`) });
}
await browser.close();
fs.writeFileSync(
  path.join(outDir, "textos.md"),
  `# Apertura de la web (14-12-2026)\n\nImágenes: ${post.slides.map((_, i) => `\`apertura-${i + 1}.png\``).join(", ")}\n\n${post.caption}\n`,
);
console.log(`ok: ${post.slides.length} slides`);
