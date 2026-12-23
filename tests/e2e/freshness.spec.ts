import { test, expect, type Page } from '@playwright/test';

// El 21-12-2026 la primera visita tras unos días sin tráfico vio en producción «Ahora sopla viento del oeste a 32 km/h»
// con el viento del día 17, y noticias de hacía cuatro días: Vercel servía la copia prerenderizada aunque hubiera caducado.
const NOW = new Date('2026-12-21T14:00:00Z');
const OLD = '2026-12-17T16:44:00.000Z';
const FRESH = '2026-12-21T13:50:00.000Z';
const wind = (updatedAt: string, windFrom: number, windSpeed: number) => ({ temperature: 15, code: 2, windSpeed, windGusts: windSpeed * 2, windFrom, waveHeight: 1, sunset: null, updatedAt });

/** Responde a `/api/tiempo` con cada dato de la lista, en orden; el último se repite. */
async function weatherReplies(page: Page, replies: object[]) {
  const calls = { n: 0 };
  await page.route('**/api/tiempo', (r) => r.fulfill({ json: replies[Math.min(calls.n++, replies.length - 1)] }));
  return calls;
}

test('el tiempo, los eventos y las noticias no se sirven de una copia guardada', async ({ request }) => {
  for (const path of ['/api/tiempo', '/api/eventos', '/api/noticias']) {
    const r = await request.get(path);
    expect(r.status(), path).not.toBe(404);
    expect(r.headers()['cache-control'], path).toBe('no-store');
    expect(r.headers()['x-nextjs-cache'], path).toBeUndefined();
  }
});

test('si llega un viento viejo, se vuelve a pedir y se enseña el de ahora', async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  await weatherReplies(page, [wind(OLD, 269, 32), wind(FRESH, 306, 26)]);
  await page.goto('/');
  await expect(page.locator('#playas')).toContainText('Ahora sopla viento del noroeste a 26 km/h');
});

test('si el viento sigue siendo viejo, no se enseña como el de ahora', async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  await weatherReplies(page, [wind(OLD, 269, 32)]);
  await page.goto('/');
  const playas = page.locator('#playas');
  await expect(playas.getByRole('alert')).toContainText('No tenemos el viento');
  await expect(playas).not.toContainText('Ahora sopla');
});

test('al volver a la pestaña horas después, el viento se actualiza solo', async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  const calls = await weatherReplies(page, [wind(FRESH, 306, 26), wind('2026-12-21T18:55:00.000Z', 180, 20)]);
  await page.goto('/');
  const playas = page.locator('#playas');
  await expect(playas).toContainText('viento del noroeste a 26 km/h');
  // Volver enseguida no gasta otra petición.
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForTimeout(300);
  expect(calls.n).toBe(1);
  await page.clock.setFixedTime(new Date('2026-12-21T19:00:00Z'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(playas).toContainText('viento del sur a 20 km/h');
});

const story = { id: 'https://example.com/hoy', title: 'Titular de hoy mismo', summary: 'Resumen', link: 'https://example.com/hoy', date: '2030-01-05T09:00:00.000Z', source: 'Formentera Avui', kind: 'noticia' };

test('si las noticias de la copia son de hace días, se cambian por las de ahora', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2030-01-05T10:00:00Z')); // la copia compilada siempre es anterior
  await page.route('**/api/noticias', (r) => r.fulfill({ json: { items: [story], updatedAt: '2030-01-05T09:58:00.000Z' } }));
  await page.goto('/');
  const news = page.locator('#noticias');
  await expect(news.getByRole('heading', { name: 'Titular de hoy mismo' })).toBeVisible();
  await expect(news).toContainText('Última revisión: 5 de enero a las 10:58');
});

test('si no se pueden actualizar las noticias, se queda lo que había y se dice de qué día es', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2030-01-05T10:00:00Z'));
  let asked = false;
  await page.route('**/api/noticias', (r) => { asked = true; return r.fulfill({ status: 500, body: '' }); });
  await page.goto('/');
  await expect.poll(() => asked).toBe(true);
  await expect(page.locator('#noticias')).toContainText(/Última revisión: \d{1,2} de [a-z]+ a las \d{1,2}:\d{2}/);
});
