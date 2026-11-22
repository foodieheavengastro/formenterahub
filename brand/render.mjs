import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const [file, out, w, h] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto(pathToFileURL(path.resolve(file)).href, { waitUntil: 'networkidle' });
await p.screenshot({ path: out, fullPage: true }); await b.close();
