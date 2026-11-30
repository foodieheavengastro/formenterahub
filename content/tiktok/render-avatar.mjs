// Foto de perfil de TikTok (720x720) con el logo de la web.
// Uso: node content/tiktok/render-avatar.mjs  →  content/tiktok/avatar.png
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const svg = fs.readFileSync(path.join(here, "../../public/logo-icon.svg"), "utf8");
const html = `<!doctype html><html><body style="margin:0;width:720px;height:720px;display:grid;place-items:center;background:#0A3442">
<div style="width:640px;height:640px">${svg.replace("<svg", '<svg width="100%" height="100%"')}</div></body></html>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 720, height: 720 } });
await page.setContent(html);
await page.screenshot({ path: path.join(here, "avatar.png") });
await browser.close();
