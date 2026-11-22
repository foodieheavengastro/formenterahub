import { test, expect } from '@playwright/test';

test('portada muestra los 3 botones y enlaza bien', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('FormenteraHub');
  await expect(page.getByText('Próximamente', { exact: true })).toBeVisible();
  const links: [string, string][] = [
    ['Busco trabajo', '/trabajo'],
    ['Busco personal', '/personal'],
    ['Tengo un negocio', '/negocio'],
  ];
  for (const [label, href] of links) {
    await expect(page.getByRole('link', { name: new RegExp(label) })).toHaveAttribute('href', href);
  }
  await expect(page.getByRole('link', { name: /privacidad/i })).toHaveAttribute('href', '/privacidad');
});

test('sin scroll horizontal a 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > 360);
  expect(overflow).toBe(false);
});

test('privacidad y gracias existen', async ({ page }) => {
  await page.goto('/privacidad');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Política de privacidad');
  await page.goto('/gracias?tipo=trabajo');
  await expect(page.getByRole('heading', { name: '¡Recibido!' })).toBeVisible();
});

test('muestra el logo y el icono de la pestaña', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('img', { name: 'Logo de FormenteraHub' })).toBeVisible();
  await expect(page.locator('link[rel="icon"][href*="icon"]').first()).toHaveCount(1);
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
});
