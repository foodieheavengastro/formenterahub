import { test, expect } from '@playwright/test';
import { dayFromISO, madridDay, ongoingEvents, upcomingEvents } from '../../lib/island/events';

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

test('los eventos de la comunidad aprobados salen en el panel y en el asistente', async ({ page }) => {
  const d = new Date();
  const date = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }; // hoy: sale el primero
  await page.route('**/api/eventos', (route) =>
    route.fulfill({
      json: [{ id: 'comunidad-e2e', name: 'Concierto solidario de prueba', kind: 'evento', place: 'Sant Ferran', date, time: '20:30', text: 'Prueba.' }],
    }),
  );
  await page.goto('/');
  const panel = page.locator('#hoy');
  await expect(panel.getByText('Concierto solidario de prueba')).toBeVisible();
  await expect(panel.getByText(/Sant Ferran · hoy/)).toBeVisible();
  // El botón del asistente aparece al bajar de la portada.
  await page.locator('#servicios').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: '¿Qué quieres hacer hoy?', exact: true }).click();
  const chat = page.getByRole('dialog', { name: 'Asistente de FormenteraHub' });
  await chat.getByLabel('Tu pregunta').fill('¿qué hay esta semana?');
  await chat.getByRole('button', { name: 'Enviar pregunta' }).click();
  await expect(chat).toContainText('Concierto solidario de prueba');
});

test('sin eventos de la comunidad, /api/eventos responde una lista vacía', async ({ request }) => {
  const r = await request.get('/api/eventos');
  expect(r.ok()).toBe(true);
  expect(await r.json()).toEqual([]);
});

test('en invierno, dónde comer pliega los sitios cerrados por temporada', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-01T12:30:00Z'));
  await page.goto('/#sitios');
  const sitios = page.locator('#sitios');
  const juan = sitios.getByRole('heading', { level: 3, name: 'Juan y Andrea' });
  await expect(sitios.getByRole('heading', { level: 3, name: 'Can Forn' })).toBeVisible();
  await expect(juan).toHaveCount(0);
  const toggle = sitios.getByRole('button', { name: /de temporada/ });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(juan).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  // Buscar un sitio de temporada lo encuentra aunque esté plegado.
  await toggle.click();
  await sitios.getByRole('searchbox', { name: 'Buscar un sitio' }).fill('Juan');
  await expect(juan).toBeVisible();
});

test('sin JavaScript, la agenda ya sale ordenada por la fecha de hoy (sin citas pasadas)', async ({ browser }) => {
  // Es lo que ve Google y lo que se ve en un móvil lento antes de hidratar.
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  // Sin JS puede haber dos copias de la sección (la de espera y la ya cargada): ninguna debe enseñar citas pasadas.
  const copies = await page.locator('section#agenda').all();
  expect(copies.length).toBeGreaterThan(0);
  // El encendido de Navidad fue el 1-12-2026: a partir del 2 no debe salir nunca.
  for (const agenda of copies) await expect(agenda).not.toContainText('Encendido de Navidad');
  await expect(page.locator('section#agenda').getByText(/^Próxim[ao] (fiesta|evento) · /).first()).toBeVisible();
  await ctx.close();
});

test('sin JavaScript, «Próximos eventos» de la portada ya sale con las citas de hoy y sin «hoy» falsos', async ({ browser }) => {
  // Antes salían fiestas de mayo y julio marcadas como «hoy» hasta hidratar (lo que ve Google y un móvil lento).
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  const card = page.locator('section#hoy .card').filter({ has: page.getByRole('heading', { name: 'Próximos eventos' }) });
  await expect(card).toHaveCount(1);
  const first = upcomingEvents(dayFromISO(madridDay(new Date())))[0].e;
  await expect(card.locator('li').first()).toContainText(first.name);
  // Sin la hora real del navegador no se dice «hoy», «mañana» ni «en N días»: podrían estar desfasados.
  await expect(card).not.toContainText(/· (hoy|mañana|en \d+ días)/);
  await expect(card).not.toContainText('Encendido de Navidad');
  // La fecha de cabecera tampoco sale vacía.
  await expect(page.locator('section#hoy p').first()).not.toBeEmpty();
  await ctx.close();
});

test('en el móvil, los nombres de «Próximos eventos» se leen enteros (sin cortar con «…»)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const card = page.locator('section#hoy .card').filter({ has: page.getByRole('heading', { name: 'Próximos eventos' }) });
  const names = card.locator('li span.font-semibold');
  await expect(names.first()).toBeVisible();
  for (const el of await names.all()) {
    const cut = await el.evaluate((n) => n.scrollWidth > n.clientWidth + 1);
    expect(cut, await el.innerText()).toBe(false);
  }
});

test('las citas de varios días ya empezadas salen en «Estos días» con su último día', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-18T11:00:00Z'));
  await page.goto('/#agenda');
  const now = page.locator('section#agenda').getByRole('region', { name: 'Estos días' });
  await expect(now.getByText('Mercat de Nadal y Mininadal')).toBeVisible();
  await expect(now.getByText(/Hasta el 10 de enero/)).toBeVisible();
  // El 18 es el último día de Blai Bonet (abre de lunes a viernes): todavía sale, y la primera que acaba va primero.
  await expect(now.getByRole('heading', { level: 3 }).first()).toHaveText('Exposición itinerante de Blai Bonet');
  // Ya empezada, no ocupa el hueco de «Próximo evento».
  await expect(page.locator('section#agenda').getByText(/^Próxim[ao] (fiesta|evento) · /)).toHaveCount(1);
  await expect(page.locator('section#agenda h3').filter({ hasText: 'Mercat de Nadal' })).toHaveCount(1);
  // También en el panel de la portada y en el asistente.
  await expect(page.locator('section#hoy li').filter({ hasText: 'Estos días:' })).toContainText('Exposición itinerante de Blai Bonet (hasta el 18 dic)');
  await page.locator('#servicios').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: '¿Qué quieres hacer hoy?', exact: true }).click();
  const chat = page.getByRole('dialog', { name: 'Asistente de FormenteraHub' });
  await chat.getByLabel('Tu pregunta').fill('¿qué hay esta semana?');
  await chat.getByRole('button', { name: 'Enviar pregunta' }).click();
  await expect(chat).toContainText('Mercat de Nadal y Mininadal');
});

test('sin JavaScript, «Estos días» ya sale con lo que sigue abierto hoy', async ({ browser }) => {
  const ongoing = ongoingEvents(dayFromISO(madridDay(new Date())));
  test.skip(ongoing.length === 0, 'Hoy no hay citas de varios días en curso');
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  const now = page.locator('section#agenda').getByRole('region', { name: 'Estos días' }).first();
  for (const e of ongoing) await expect(now).toContainText(e.name);
  await ctx.close();
});
