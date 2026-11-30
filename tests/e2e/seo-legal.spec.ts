import { test, expect } from '@playwright/test';

test('robots y sitemap', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('sitemap.xml');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const p of ['/trabajo', '/personal', '/negocio']) expect(sitemap).toContain(p);
});

test('cada formulario tiene su propio título', async ({ page }) => {
  await page.goto('/trabajo');
  await expect(page).toHaveTitle(/Busco trabajo/);
  await page.goto('/personal');
  await expect(page).toHaveTitle(/Busco personal/);
  await page.goto('/negocio');
  await expect(page).toHaveTitle(/negocio/i);
});

test('la política de privacidad cubre lo que exige el RGPD', async ({ page }) => {
  await page.goto('/privacidad');
  for (const t of ['Base legal', 'Quién recibe tus datos', 'Agencia Española de Protección de Datos']) {
    await expect(page.getByText(t, { exact: false }).first()).toBeVisible();
  }
});

test('la portada explica qué es y cómo funciona', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Formentera, al día');
  await expect(page.getByRole('heading', { name: 'Hoy en Formentera' })).toBeVisible();
  await page.goto('/creditos');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Créditos');
});
