// Ilustraciones marinas de los fondos de la web (public/fondos/*.svg).
// Uso: node brand/fondos.mjs
// Todo sale de aquí: la costa es la de OpenStreetMap (lib/island/coast.ts, ODbL) y el resto son dibujos propios.
// Aleatoriedad con semilla: si no se toca el código, los archivos salen siempre iguales.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public/fondos");
fs.mkdirSync(out, { recursive: true });

let seed = 7;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + ((seed - 1) / 2147483646) * (b - a);
};
const pick = (list) => list[Math.floor(rnd(0, list.length))];
const f = (n) => Number(n.toFixed(1));
const save = (name, w, h, body, box = `0 0 ${w} ${h}`) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${w}" height="${h}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  fs.writeFileSync(path.join(out, `${name}.svg`), svg);
  console.log(`${name}.svg ${(svg.length / 1024).toFixed(1)} KB`);
};

/* ---------- 1. Carta náutica: la costa real con sus curvas de profundidad ---------- */
const coast = fs
  .readFileSync(path.join(root, "lib/island/coast.ts"), "utf8")
  .match(/COAST_PATH =\s*"([^"]+)"/)[1];
{
  // Cada banda es la propia costa con un trazo más ancho: de lo hondo (claro) a la orilla (turquesa).
  const bands = [
    [1060, "#e3f4f3"],
    [800, "#d6f0ee"],
    [570, "#c5eae7"],
    [375, "#aee1de"],
    [220, "#93d6d3"],
    [100, "#74c9c6"],
  ];
  const line = "#3fa9a8";
  const body =
    `<defs><path id="c" d="${coast}"/></defs>` +
    bands.map(([w, c]) => `<use href="#c" stroke="${line}" stroke-opacity=".5" stroke-width="${w + 5}"/><use href="#c" stroke="${c}" stroke-width="${w}"/>`).join("") +
    `<use href="#c" fill="#fbf1df" stroke="#e2bf8c" stroke-width="5"/>`;
  save("carta", 2300, 2300, body, "-650 -600 2300 2300");
}

/* ---------- 2. Posidonia: pradera que se repite en horizontal ---------- */
{
  const W = 1600, H = 300;
  // Cinta de ancho constante y punta redonda, con dos curvas: la mueve la corriente.
  const blade = (x, h, w, lean, color) => {
    const y = (k) => f(H - h * k);
    return `<path d="M${f(x)} ${H + 6}C${f(x - lean * 0.6)} ${y(0.3)} ${f(x + lean * 0.5)} ${y(0.45)} ${f(x + lean * 0.35)} ${y(0.66)}S${f(x + lean * 0.75)} ${y(0.9)} ${f(x + lean)} ${y(0.97)}" stroke="${color}" stroke-width="${f(w)}"/>`;
  };
  const layer = (n, hMin, hMax, colors) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = rnd(0, W);
      // Matas: más altas en unos sitios que en otros, con periodo exacto W para que el borde encaje.
      const clump = 0.62 + 0.38 * Math.sin((x / W) * Math.PI * 2 * 3 + 1) * Math.cos((x / W) * Math.PI * 2 * 2);
      const b = [rnd(hMin, hMax) * clump, rnd(6, 10), rnd(16, 58), pick(colors)];
      s += blade(x, ...b);
      if (x < 90) s += blade(x + W, ...b);
      if (x > W - 90) s += blade(x - W, ...b);
    }
    return s;
  };
  save("posidonia", W, H, layer(88, 170, 290, ["#8ccfbe", "#9bd7c6"]) + layer(96, 110, 225, ["#4fa690", "#5db39b"]) + layer(100, 60, 155, ["#1f7a68", "#2b8a75", "#176455"]));
}

/* ---------- Pez (de perfil, mirando a la izquierda) ---------- */
const fish = (L, { body, line, belly }) => {
  const p = (x, y) => `${f(x * L)} ${f(y * L)}`;
  return (
    `<path d="M${p(0, 0.01)}C${p(0.1, -0.12)} ${p(0.34, -0.2)} ${p(0.56, -0.13)}C${p(0.7, -0.08)} ${p(0.78, -0.035)} ${p(0.84, -0.03)}L${p(1, -0.14)}C${p(0.95, -0.04)} ${p(0.95, 0.05)} ${p(1.01, 0.15)}L${p(0.84, 0.035)}C${p(0.76, 0.05)} ${p(0.68, 0.1)} ${p(0.52, 0.14)}C${p(0.32, 0.18)} ${p(0.1, 0.12)} ${p(0, 0.01)}Z" fill="${body}"/>` +
    `<path d="M${p(0.02, 0.03)}C${p(0.16, 0.12)} ${p(0.34, 0.17)} ${p(0.52, 0.14)}C${p(0.66, 0.1)} ${p(0.74, 0.055)} ${p(0.82, 0.035)}C${p(0.6, 0.06)} ${p(0.3, 0.08)} ${p(0.02, 0.03)}Z" fill="${belly}"/>` +
    `<path d="M${p(0.3, -0.165)}C${p(0.4, -0.25)} ${p(0.54, -0.22)} ${p(0.62, -0.11)}" fill="${body}"/>` +
    `<path d="M${p(0.2, -0.11)}C${p(0.245, -0.03)} ${p(0.24, 0.05)} ${p(0.19, 0.11)}M${p(0.29, -0.06)}C${p(0.46, -0.09)} ${p(0.64, -0.05)} ${p(0.8, -0.008)}M${p(0.29, 0)}C${p(0.46, -0.015)} ${p(0.62, 0)} ${p(0.78, 0.01)}" stroke="${line}" stroke-width="${f(L * 0.014)}"/>` +
    `<circle cx="${f(L * 0.1)}" cy="${f(L * -0.03)}" r="${f(L * 0.018)}" fill="${line}"/>`
  );
};

/* ---------- 3. Banco de salpas ---------- */
{
  let s = "";
  const spots = [[60, 150, 118], [190, 92, 132], [205, 205, 112], [335, 140, 140], [370, 248, 104], [480, 78, 112], [500, 192, 128], [640, 132, 112], [655, 236, 94], [765, 182, 88]];
  for (const [x, y, L] of spots)
    s += `<g transform="translate(${x} ${y}) rotate(${f(rnd(-9, 3))})">${fish(L, { body: pick(["#2f8f97", "#3c9ea4", "#2a7f8c"]), belly: "#cdeae2", line: "#0c4a5e" })}</g>`;
  save("salpas", 880, 320, s);
}

/* ---------- 4. Peix sec: el pescado que se seca al sol colgado de una rama de sabina ---------- */
{
  let s = `<path d="M-10 44C120 18 240 62 380 40S640 22 830 52" stroke="#8a5a3a" stroke-width="13"/><path d="M180 44C210 20 236 14 262 -6M520 36C548 12 570 8 590 -8" stroke="#8a5a3a" stroke-width="8"/>`;
  const at = [[70, 170], [165, 205], [262, 182], [362, 222], [462, 188], [560, 210], [655, 176], [745, 194]];
  for (const [i, [x, L]] of at.entries()) {
    const y = 42 + 8 * Math.sin(x / 60);
    const c = [["#d9825f", "#f6d3bd"], ["#c96f52", "#f2c4ab"], ["#e39a6f", "#f9dfc6"]][i % 3];
    // Cuelga de la cola: el pez se gira para que la cabeza quede abajo.
    s += `<path d="M${x} ${f(y)}V${f(y + 26)}" stroke="#8a5a3a" stroke-width="3"/><g transform="translate(${x} ${f(y + 20 + L * 0.95)}) rotate(${f(-90 + rnd(-5, 5))})">${fish(L, { body: c[0], belly: c[1], line: "#7c3b28" })}</g>`;
  }
  save("peix-sec", 820, 320, s);
}

/* ---------- 5. Horizonte: cabo de La Mola con su faro, molino, higuera con puntales y sabinas ---------- */
{
  const W = 1600, H = 340;
  const sun = `<circle cx="520" cy="236" r="92" fill="#f6b08c"/>`;
  const sea = `<path d="M0 236H${W}V${H}H0Z" fill="#9fdad6"/>`;
  const glint = Array.from({ length: 9 }, (_, i) => {
    const w = 190 - i * 17, y = 246 + i * 9.5;
    return `<path d="M${f(520 - w / 2 + rnd(-16, 16))} ${f(y)}h${f(w)}" stroke="#f9cdb3" stroke-width="3.5"/>`;
  }).join("");
  const far = `<path d="M690 237C760 226 830 222 900 214C960 206 1000 178 1060 158C1120 140 1200 132 1290 128C1370 124 1440 124 1500 128C1530 131 1544 160 1550 190C1553 210 1562 226 1572 237Z" fill="#e3a184"/><path d="M1060 158C1120 140 1200 132 1290 128C1370 124 1440 124 1500 128C1530 131 1544 160 1550 190C1520 176 1500 168 1476 172C1440 178 1420 166 1380 170C1300 178 1240 168 1180 176C1130 182 1090 172 1060 158Z" fill="#8fae86"/>`;
  const lighthouse = `<g transform="translate(1452 127)"><path d="M-30 0V-20H30V0Z" fill="#fffaf1"/><path d="M-9 -18L-7 -74H7L9 -18Z" fill="#fffaf1"/><path d="M-10 -74H10" stroke="#8a4a35" stroke-width="4"/><path d="M-5 -76V-86H5V-76Z" fill="#f2a65a"/><path d="M-7 -86L0 -95L7 -86Z" fill="#8a4a35"/><path d="M-18 -13V-6M18 -13V-6" stroke="#8a4a35" stroke-width="4" stroke-linecap="butt"/></g>`;
  const mill = `<g transform="translate(1208 140)"><path d="M-21 0L-16 -46H16L21 0Z" fill="#fffaf1"/><path d="M-18 -46L0 -64L18 -46Z" fill="#8a4a35"/><g stroke="#8a4a35" stroke-width="2">${[0, 45, 90, 135].map((a) => `<path d="M0 -30V30" transform="translate(0 -50) rotate(${a + 12})"/>`).join("")}<circle cx="0" cy="-50" r="29"/></g></g>`;
  const near = `<path d="M0 ${H}V262C90 246 190 250 300 268C420 288 520 300 660 302C860 304 1010 292 1180 296C1340 300 1480 286 ${W} 270V${H}Z" fill="#f3d3a8"/><path d="M0 ${H}V296C120 282 250 292 380 306C520 320 700 322 880 318C1100 314 1380 322 ${W} 300V${H}Z" fill="#ebc18d"/>`;
  // Higuera de Formentera: copa enorme y baja, sostenida con puntales de madera.
  const fig =
    `<g transform="translate(212 268)"><g stroke="#7a5238" stroke-width="4">${[-132, -98, -62, 58, 94, 128].map((x) => `<path d="M${x} ${f(6 + Math.abs(x) * 0.03)}L${f(x * 0.93)} -44"/>`).join("")}</g>` +
    `<path d="M-8 6C-4 -16 -12 -30 -40 -52M2 6C2 -20 6 -34 2 -62M8 6C8 -14 24 -32 52 -52" stroke="#7a5238" stroke-width="11"/>` +
    `<path d="M-158 -38C-166 -62 -138 -74 -118 -72C-108 -94 -74 -100 -54 -90C-40 -110 2 -114 20 -96C42 -108 78 -102 88 -84C116 -90 144 -74 142 -58C160 -52 160 -36 146 -34C116 -42 92 -32 66 -38C36 -30 8 -42 -18 -36C-50 -30 -80 -42 -108 -34C-128 -30 -146 -30 -158 -38Z" fill="#4f8f6b"/>` +
    `<path d="M-118 -66C-96 -80 -76 -80 -60 -74M-38 -84C-18 -96 2 -94 14 -84M44 -84C62 -90 76 -84 84 -74M-128 -50C-100 -58 -70 -52 -50 -56M4 -62C30 -70 64 -64 96 -58" stroke="#86b98c" stroke-width="4"/></g>`;
  const sabina = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 4C4 -10 14 -22 26 -36" stroke="#7a5238" stroke-width="7"/><path d="M-16 -22C-10 -44 14 -62 46 -62C72 -62 92 -52 98 -42C78 -38 64 -26 40 -24C20 -22 0 -14 -16 -22Z" fill="#3f7f62"/></g>`;
  save("horizonte", W, H, sun + sea + glint + far + lighthouse + mill + near + fig + sabina(900, 306, 1) + sabina(1010, 312, 0.7) + sabina(1330, 310, 0.9));
}

/* ---------- 6. Llaüt con vela latina ---------- */
save(
  "llaut", 260, 250,
  `<path d="M118 196V28" stroke="#7a5238" stroke-width="6"/><path d="M40 92L206 14" stroke="#7a5238" stroke-width="5"/>` +
    `<path d="M44 94C92 78 160 44 203 18C206 80 196 136 176 178C132 172 76 142 44 94Z" fill="#fff6e6" stroke="#e2bf8c" stroke-width="3"/><path d="M86 84C112 118 146 150 180 164M128 62C148 96 170 122 192 130" stroke="#ecc99a" stroke-width="3"/>` +
    `<path d="M22 182C72 200 178 200 240 176C232 214 206 234 168 236H88C52 234 30 214 22 182Z" fill="#fffaf1"/><path d="M22 182C72 200 178 200 240 176L237 189C178 212 74 212 26 195Z" fill="#e8795a"/><path d="M36 214C88 226 176 226 222 210C210 228 192 235 168 236H88C62 235 46 226 36 214Z" fill="#0c5a8a"/>`,
);

/* ---------- 7. Sargantana: la lagartija que es el emblema de la isla ---------- */
{
  // Cuerpo: un grosor variable a lo largo de una curva.
  const spine = (t) => [60 + 560 * t, 150 + 46 * Math.sin(t * 6.4 + 0.5) * (0.35 + t)];
  const width = (t) => (t < 0.1 ? 4 + 17 * Math.sin((t / 0.1) * 1.75) : t < 0.16 ? 20.7 - 73 * (t - 0.1) : t < 0.42 ? 16.3 + 12 * Math.sin(((t - 0.16) / 0.26) * Math.PI) : 16.3 * Math.max(0, 1 - (t - 0.42) / 0.58) ** 1.5 + 1.2);
  const normal = (t) => {
    const [a, b] = [spine(t - 0.002), spine(t + 0.002)];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]], m = Math.hypot(dx, dy);
    return [-dy / m, dx / m];
  };
  const side = (k, sgn, from = 0, to = 1) => Array.from({ length: 61 }, (_, i) => from + ((to - from) * i) / 60).map((t) => {
    const [x, y] = spine(t), [nx, ny] = normal(t), w = width(t) * k * sgn;
    return `${f(x + nx * w)} ${f(y + ny * w)}`;
  });
  const body = `<path d="M${side(1, 1).join("L")}L${side(1, -1).reverse().join("L")}Z" fill="#2f9c8e" stroke="#2f9c8e" stroke-width="4"/>`;
  const stripe = (k) => `<path d="M${side(Math.abs(k), Math.sign(k), 0.15, 0.8).join("L")}" stroke="#bfe6c8" stroke-width="3.5" stroke-dasharray="1 10"/>`;
  const leg = (t, sgn, fwd) => {
    const [x, y] = spine(t), [nx, ny] = normal(t), s = sgn;
    const knee = [x + nx * 42 * s - fwd * 12, y + ny * 42 * s], foot = [knee[0] + fwd * 30, knee[1] + 24 * s];
    const toes = [-0.75, -0.25, 0.25, 0.75].map((a) => `M${f(foot[0])} ${f(foot[1])}l${f(Math.sin(a + (fwd < 0 ? -0.9 : 0.9)) * 17)} ${f(Math.cos(a) * 13 * s)}`).join("");
    return `<path d="M${f(x)} ${f(y)}L${f(knee[0])} ${f(knee[1])}L${f(foot[0])} ${f(foot[1])}" stroke="#2f9c8e" stroke-width="10"/><path d="${toes}" stroke="#2f9c8e" stroke-width="4.5"/>`;
  };
  const [ex, ey] = spine(0.045), [nx, ny] = normal(0.045);
  save("sargantana", 680, 300, leg(0.2, 1, -1) + leg(0.2, -1, -1) + leg(0.41, 1, 1) + leg(0.41, -1, 1) + body + stripe(0.5) + stripe(-0.5) + [1, -1].map((s) => `<circle cx="${f(ex + nx * 8 * s)}" cy="${f(ey + ny * 8 * s)}" r="3.6" fill="#06324a"/>`).join(""));
}

/* ---------- 8. Olas: borde entre secciones (máscara) y rizos de arena bajo el agua ---------- */
{
  // Periodo exacto de 1440 para que se repita sin corte.
  const wave = (x) => 34 + 13 * Math.sin((x / 1440) * Math.PI * 4) + 9 * Math.sin((x / 1440) * Math.PI * 10 + 1.2) + 4 * Math.sin((x / 1440) * Math.PI * 18 + 0.4);
  const pts = Array.from({ length: 121 }, (_, i) => `${i * 12} ${f(wave(i * 12))}`);
  save("ola", 1440, 64, `<path d="M0 64L${pts.join("L")}L1440 64Z" fill="#000"/>`);

  let s = "";
  for (let r = 0; r < 15; r++) {
    const y0 = 20 + r * 40;
    const row = (x) => y0 + 9 * Math.sin((x / 1200) * Math.PI * 6 + r * 0.7) + 5 * Math.sin((x / 1200) * Math.PI * 14 + r * 1.9);
    s += `<path d="M${Array.from({ length: 76 }, (_, i) => `${i * 16} ${f(row(i * 16))}`).join("L")}" stroke="#fff" stroke-width="${f(rnd(2, 5))}" stroke-dasharray="${f(rnd(120, 420))} ${f(rnd(30, 120))}"/>`;
  }
  save("rizos", 1200, 600, s);
}
