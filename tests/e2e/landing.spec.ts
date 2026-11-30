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
  // Tras hidratar cambian los textos (agenda por fecha real, tiempo…): hay que medir también después.
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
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

test('secciones de la isla: playas según el viento, servicios, trabajo y mi lista', async ({ page }) => {
  await page.goto('/');
  for (const name of ['Hoy en Formentera', 'Noticias y novedades', 'La playa de hoy según el viento', 'Planes y rincones de la isla', 'Agenda de la isla', 'Dónde comer y beber', 'Farmacias, taxis y urgencias', 'Trabajo de temporada en la isla']) {
    await expect(page.getByRole('heading', { level: 2, name: new RegExp(name) })).toBeVisible();
  }
  await expect(page.getByRole('heading', { level: 3, name: 'Mi lista de playas y sitios' })).toBeVisible();
  await expect(page.getByRole('img', { name: /Mapa de Formentera/ })).toBeVisible();
  // Las zonas viven en el mapa y filtran la lista.
  await page.getByRole('button', { name: /Zona Oeste/ }).click();
  await expect(page.locator('#playas ol > li')).toHaveCount(1);
  await page.getByRole('button', { name: 'Ver toda la isla' }).click();
  await expect(page.getByRole('link', { name: /Emergencias/ })).toHaveAttribute('href', 'tel:112');

  // Con viento del norte, la primera playa queda protegida.
  await page.locator('#playas').getByRole('button', { name: 'N', exact: true }).click();
  await expect(page.locator('#playas ol > li').first()).toContainText('Protegida');

  // Guardar en mi lista y que siga al recargar.
  await page.getByRole('button', { name: 'Guardar Cala Saona en mi lista' }).click();
  await expect(page.locator('#lista')).toContainText('Cala Saona');
  await page.reload();
  await expect(page.locator('#lista')).toContainText('Cala Saona');

  // En la portada, Trabajo solo lleva a la bolsa y al kit.
  await expect(page.locator('#trabajo').getByRole('link', { name: /Apuntarme a la bolsa/ })).toHaveAttribute('href', '/trabajo');
});

test('el kit de candidatura no deja escribir hasta tener nombre y experiencia', async ({ page }) => {
  await page.goto('/trabajo');
  const kit = page.locator('#empresas');
  await expect(kit.locator('a[href^="mailto:"]')).toHaveCount(0);
  await kit.getByLabel(/Tu nombre/).fill('Lucía');
  await kit.getByLabel(/Tu experiencia/).fill('sala y barra');
  await expect(kit.locator('a[href^="mailto:"]').first()).toHaveAttribute('href', /Luc%C3%ADa/);
});

test('si falla el tiempo, las playas no se ordenan y se puede reintentar', async ({ page }) => {
  await page.route('**/api/tiempo', (r) => r.fulfill({ status: 503, body: '{}' }));
  await page.goto('/');
  const playas = page.locator('#playas');
  await expect(playas.getByRole('alert')).toContainText('No tenemos el viento');
  await expect(playas.getByRole('button', { name: 'Reintentar' })).toBeVisible();
  await expect(playas.locator('ol').getByText('Protegida')).toHaveCount(0);
});

test('el asistente responde a preguntas escritas y planifica el día', async ({ page }) => {
  await page.goto('/#servicios');
  await page.getByRole('button', { name: '¿Qué quieres hacer hoy?', exact: true }).click();
  const panel = page.getByRole('dialog', { name: 'Asistente de FormenteraHub' });
  await panel.getByLabel('Tu pregunta').fill('¿dónde hay una farmacia?');
  await panel.getByRole('button', { name: 'Enviar pregunta' }).click();
  await expect(panel).toContainText('Farmacias');
  await expect(panel.getByRole('link', { name: '112' })).toHaveAttribute('href', 'tel:112');
  await panel.getByRole('button', { name: 'Planéame el día' }).click();
  await expect(panel).toContainText(/Mañana|No tengo el viento|no tengo el viento/i);
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
});

test('los puntos de la foto de portada se pueden pulsar con el ratón', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const dot = page.getByRole('link', { name: /^Estany Pudent/ });
  // Un clic real (sin forzar): falla si algo tapa el punto.
  await dot.click();
  await expect(page).toHaveURL(/#planes$/);
});
