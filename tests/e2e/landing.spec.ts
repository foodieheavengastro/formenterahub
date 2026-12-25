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
  await expect(page.getByRole('group', { name: /Mapa de Formentera/ })).toBeVisible();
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

test('en invierno, un chiringuito de temporada no sale abierto aunque Google dé su horario de verano', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-17T12:30:00Z'));
  const everyDay = Array.from({ length: 7 }, (_, day) => ({ open: { day, hour: 13, minute: 0 }, close: { day, hour: 18, minute: 0 } }));
  await page.route('**/api/horarios', (r) => r.fulfill({ json: { 'juan-y-andrea': { periods: everyDay, status: 'OPERATIONAL' }, 'can-forn': { periods: everyDay, status: 'OPERATIONAL' } } }));
  await page.goto('/#sitios');
  const sitios = page.locator('#sitios');
  // El horario de Google sí cuenta para los que abren en invierno.
  await expect(sitios.locator('article', { hasText: 'Can Forn' })).toContainText('Abierto ahora · cierra a las 18:00');
  const juan = sitios.locator('article', { hasText: 'Juan y Andrea' });
  await expect(juan).toHaveCount(0);
  await sitios.getByRole('button', { name: /de temporada/ }).click();
  await expect(juan).toContainText('Suele cerrar en invierno');
  await expect(juan).not.toContainText('Abierto ahora');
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
  await expect(now.getByRole('heading', { level: 4, name: 'Mercat de Nadal', exact: true })).toBeVisible();
  // El Mininadal enseña su siguiente actividad: el 18 no hay, la próxima es el sábado 19.
  await expect(now.getByText(/Mañana a las 17:00: «Toc de màgia»/)).toBeVisible();
  await expect(now.getByText(/Hasta el 10 de enero/)).toBeVisible();
  // El 18 es el último día de Blai Bonet (abre de lunes a viernes): todavía sale, y la primera que acaba va primero.
  await expect(now.getByRole('heading', { level: 4 }).first()).toHaveText('Exposición itinerante de Blai Bonet');
  // Ya empezada, no ocupa el hueco de «Próximo evento».
  await expect(page.locator('section#agenda').getByText(/^Próxim[ao] (fiesta|evento) · /)).toHaveCount(1);
  await expect(page.locator('section#agenda').locator('h3, h4').filter({ hasText: 'Mercat de Nadal' })).toHaveCount(1);
  // También en el panel de la portada y en el asistente.
  await expect(page.locator('section#hoy li').filter({ hasText: 'Estos días:' })).toContainText(/Exposición itinerante de Blai Bonet \(hasta el 18 dic\).*Mercat de Nadal \(hasta el 10 ene\)/);
  await page.locator('#servicios').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: '¿Qué quieres hacer hoy?', exact: true }).click();
  const chat = page.getByRole('dialog', { name: 'Asistente de FormenteraHub' });
  await chat.getByLabel('Tu pregunta').fill('¿qué hay esta semana?');
  await chat.getByRole('button', { name: 'Enviar pregunta' }).click();
  await expect(chat).toContainText('Mercat de Nadal (hasta el 10 de enero)');
});

test('lector de pantalla: los titulares de la portada no se saltan niveles y la Agenda va por grupos', async ({ page }) => {
  // Con VoiceOver o TalkBack se navega de titular en titular: el nivel dice a qué grupo pertenece cada cita.
  await page.clock.setFixedTime(new Date('2026-12-18T11:00:00Z'));
  await page.goto('/');
  const levels = await page.evaluate(() =>
    [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')]
      .filter((h) => !h.closest('[inert], [aria-hidden="true"]'))
      .map((h) => ({ level: Number(h.tagName[1]), text: (h.textContent ?? '').trim() })),
  );
  expect(levels[0].level).toBe(1);
  for (let i = 1; i < levels.length; i++) {
    expect(levels[i].level - levels[i - 1].level, `«${levels[i - 1].text}» → «${levels[i].text}»`).toBeLessThanOrEqual(1);
  }
  const agenda = page.locator('section#agenda');
  const estos = agenda.getByRole('region', { name: 'Estos días' });
  await expect(estos.getByRole('heading', { level: 3, name: 'Estos días' })).toBeAttached();
  await expect(estos.getByRole('heading', { level: 4, name: 'Mercat de Nadal', exact: true })).toBeVisible();
  const mercados = agenda.getByRole('region', { name: 'Mercados' });
  await expect(mercados.getByRole('heading', { level: 3, name: 'Mercados' })).toBeAttached();
  await expect(mercados.getByRole('heading', { level: 4, name: 'Mercado de segunda mano' })).toBeVisible();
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

test('«Recomendado» trae las mismas tarjetas antes y después de cargar el JavaScript', async ({ browser }) => {
  // Antes pasaba de 6 a 9 al hidratar: los sitios para comer no salían en el HTML del servidor.
  const dots = (page: import('@playwright/test').Page) => page.getByRole('tablist', { name: 'Recomendaciones' }).getByRole('tab');
  const plain = await browser.newContext({ javaScriptEnabled: false });
  const before = await plain.newPage();
  await before.goto('/');
  const count = await dots(before).count();
  await plain.close();
  const ctx = await browser.newContext();
  const after = await ctx.newPage();
  await after.goto('/');
  // La cabecera solo enseña «en N días» u «hoy» cuando ya hay hora del navegador: señal de que ha hidratado.
  await expect(after.locator('section#hoy').getByText(/· (hoy|mañana|en \d+ días)/).first()).toBeVisible();
  expect(await dots(after).count()).toBe(count);
  expect(count).toBe(9);
  await ctx.close();
});

test('en el móvil, los puntos de «Recomendado» se pueden tocar (24 px) y caben en la tarjeta', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const tabs = page.getByRole('tablist', { name: 'Recomendaciones' }).getByRole('tab');
  await expect(tabs.first()).toBeVisible();
  for (const el of await tabs.all()) {
    const box = (await el.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
  }
  const card = page.locator('[aria-roledescription="carrusel"]');
  const fits = await card.evaluate((c) => [...c.querySelectorAll('button')].every((b) => b.getBoundingClientRect().right <= c.getBoundingClientRect().right));
  expect(fits).toBe(true);
  await tabs.nth(4).click();
  await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true');
});

test('en el móvil, el asistente va dentro de la barra de abajo y no tapa el contenido', async ({ page }) => {
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/');
    const bar = page.locator('nav[aria-label="Acción principal"]');
    const ask = page.locator('button[aria-controls="asistente"]');
    // Se repite hasta que la página ya responde (recién cargada puede crecer o no estar hidratada).
    await expect(async () => {
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
      await expect(ask).toHaveAttribute('aria-hidden', 'false', { timeout: 500 });
    }).toPass();
    // La barra entra con una animación: se mide cuando ya está quieta.
    await expect.poll(async () => { const b = (await bar.boundingBox())!; return Math.round(b.y + b.height); }).toBe(740);
    const [b, a, link] = [(await bar.boundingBox())!, (await ask.boundingBox())!, (await bar.getByRole('link').boundingBox())!];
    expect(a.y, 'no sobresale por encima de la barra').toBeGreaterThanOrEqual(b.y);
    expect(a.y + a.height).toBeLessThanOrEqual(740);
    expect(a.height, 'se puede tocar').toBeGreaterThanOrEqual(44);
    expect(link.x + link.width, 'no pisa el botón principal').toBeLessThanOrEqual(a.x);
    expect(link.height, 'el texto cabe en una línea').toBeLessThanOrEqual(52);
    await ask.click();
    await expect(page.getByRole('dialog', { name: 'Asistente de FormenteraHub' })).toBeVisible();
  }
});

test('en el móvil, en «La playa de hoy» la barra de abajo sigue y «Pregúntame» no queda suelto sobre las playas', async ({ page }) => {
  // Antes la barra se escondía en esta sección (su botón llevaba a ella misma) y «Pregúntame» flotaba sobre las tarjetas y el mapa.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const bar = page.locator('nav[aria-label="Acción principal"]');
  const ask = page.locator('button[aria-controls="asistente"]');
  await expect(async () => {
    await page.evaluate(() => window.scrollTo({ top: document.getElementById('playas')!.getBoundingClientRect().top + scrollY + 600, behavior: 'instant' }));
    await expect(bar).not.toHaveAttribute('inert', /.*/, { timeout: 500 });
  }).toPass();
  const link = bar.getByRole('link');
  await expect(link).toHaveAccessibleName('Ver la agenda');
  await expect(link).toHaveAttribute('href', '#agenda');
  await expect.poll(async () => { const b = (await bar.boundingBox())!; return Math.round(b.y + b.height); }).toBe(844);
  const [b, a] = [(await bar.boundingBox())!, (await ask.boundingBox())!];
  expect(a.y, '«Pregúntame» va dentro de la barra').toBeGreaterThanOrEqual(b.y);
});

test('fondos marinos: decorativos, cargan y no estorban', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', (r) => { if (r.url().includes('/fondos/') && r.status() >= 400) failed.push(r.url()); });
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const art = page.locator('[data-sea-art]');
    await expect(art).toHaveCount(5);
    for (const el of await art.all()) {
      await expect(el).toHaveAttribute('aria-hidden', 'true');
      await expect(el).toHaveCSS('pointer-events', 'none');
    }
    await page.waitForLoadState('load');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  }
  expect(failed).toEqual([]);
});

test('fondo marino a los lados de la portada, solo en escritorio', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  const sea = page.locator('.sea-hero');
  await expect(sea).toBeVisible();
  await expect(page.locator('.sea-hero-salpas').first()).toHaveCSS('background-image', /salpas\.svg/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(sea).toBeHidden();
});

test('en el móvil, los textos secundarios de la portada se leen (contraste WCAG AA)', async ({ page }) => {
  // Mide el contraste de verdad: oculta el texto, hace una captura y compara su color con el fondo que hay debajo
  // (en las tarjetas de cristal del hero el fondo es la foto difuminada, no un color fijo).
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);
  const zones = ['.glass', '#agenda li', 'div:has(> [aria-label="Únete a FormenteraHub"])'];
  const texts = await page.evaluate((zones) => {
    const out: { text: string; color: string; large: boolean; x: number; y: number; w: number; h: number }[] = [];
    for (const zone of zones)
      for (const root of document.querySelectorAll(zone))
        for (const el of [root, ...root.querySelectorAll('*')]) {
          const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent!.trim()).map((n) => n.textContent!.trim()).join(' ');
          const r = el.getBoundingClientRect();
          if (!own || !r.width || el.closest('[aria-hidden="true"]')) continue;
          const cs = getComputedStyle(el);
          const size = parseFloat(cs.fontSize);
          out.push({ text: own.slice(0, 40), color: cs.color, large: size >= 24 || (Number(cs.fontWeight) >= 700 && size >= 18.66), x: r.x, y: r.y + scrollY, w: r.width, h: r.height });
        }
    const hide = document.createElement('style');
    hide.textContent = zones.map((z) => `${z}, ${z} * { color: transparent !important; text-shadow: none !important; }`).join('\n');
    document.head.append(hide);
    return out;
  }, zones);
  expect(texts.length).toBeGreaterThan(8);
  const shot = (await page.screenshot({ fullPage: true })).toString('base64');
  const fails = await page.evaluate(async ({ shot, texts }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${shot}`;
    await img.decode();
    const cv = document.createElement('canvas');
    cv.width = img.width;
    cv.height = img.height;
    const cx = cv.getContext('2d', { willReadFrequently: true })!;
    cx.drawImage(img, 0, 0);
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const out: string[] = [];
    for (const t of texts) {
      const d = cx.getImageData(Math.round(t.x), Math.round(t.y), Math.max(1, Math.round(t.w)), Math.max(1, Math.round(t.h))).data;
      // Fondo = el píxel de luminancia mediana (las esquinas redondeadas de una etiqueta no lo falsean).
      const px: number[][] = [];
      for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]);
      px.sort((p, q) => lum(p) - lum(q));
      const bg = px[Math.floor(px.length / 2)];
      // Color del texto (oklab, con transparencia…) mezclado sobre ese fondo, como lo pinta el navegador.
      const one = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      one.fillStyle = `rgb(${bg.join(',')})`;
      one.fillRect(0, 0, 1, 1);
      one.fillStyle = t.color;
      one.fillRect(0, 0, 1, 1);
      const fg = [...one.getImageData(0, 0, 1, 1).data].slice(0, 3);
      const [a, b] = [lum(fg), lum(bg)];
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (ratio < (t.large ? 3 : 4.5)) out.push(`«${t.text}»: ${ratio.toFixed(2)}:1`);
    }
    return out;
  }, { shot, texts });
  expect(fails).toEqual([]);
});

test('accesibilidad: los enlaces y controles de la portada tienen nombre y se pueden pedir por voz', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  // La foto de «Playa de hoy» es un enlace: tiene que decir adónde lleva.
  await expect(page.locator('.glass a[href="#playas"]').filter({ visible: true }).first()).toHaveAccessibleName(/ver las playas de hoy/i);
  // WCAG 2.5.3: el nombre empieza por el texto que se ve («Ver en Google Maps»), para poder decirlo con el control por voz.
  const maps = page.locator('#sitios a').filter({ hasText: 'Ver en Google Maps' });
  expect(await maps.count()).toBeGreaterThan(0);
  for (const a of (await maps.all()).slice(0, 5)) await expect(a).toHaveAccessibleName(/^Ver en Google Maps/);
  // El mapa del viento tiene botones dentro: es un grupo con nombre, no una imagen (una imagen esconde lo que lleva dentro).
  await expect(page.getByRole('group', { name: /Mapa de Formentera/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /Mapa de Formentera/ })).toHaveCount(0);
});

test('accesibilidad: con el tabulador no se entra en la cabecera ni en la barra de abajo mientras están escondidas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const header = page.locator('header').first();
  const bar = page.locator('nav[aria-label="Acción principal"]');
  await expect(header).toHaveAttribute('inert', '');
  await expect(bar).toHaveAttribute('inert', '');
  await expect(async () => {
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await expect(header).not.toHaveAttribute('inert', /.*/, { timeout: 500 });
  }).toPass();
});

test('a 320 px (móvil pequeño o zoom al 400 %) la portada cabe: tarjetas, botón de abajo y titulares largos', async ({ page }) => {
  // WCAG 1.4.10. Un titular con una dirección web o una etiqueta larga no puede ensanchar la página entera.
  await page.setViewportSize({ width: 320, height: 640 });
  await page.clock.setFixedTime(new Date('2030-01-05T10:00:00Z')); // la copia compilada es anterior: pide las noticias
  const story = { summary: 'Resumen', link: 'https://example.com/a', date: '2030-01-05T09:00:00.000Z', source: 'Formentera Avui', kind: 'noticia' };
  const title = 'Consulta en saladepremsa.consellformentera.com/convocatorias2030';
  await page.route('**/api/noticias', (r) => r.fulfill({ json: { items: [{ ...story, id: 'a', title }, { ...story, id: 'b', title: `Más: ${title}` }], updatedAt: '2030-01-05T09:58:00.000Z' } }));
  await page.route('**/api/tiempo', (r) => r.fulfill({ json: { temperature: 15, code: 1, windSpeed: 26, windGusts: 48, windFrom: 306, waveHeight: 1, sunset: null, updatedAt: '2030-01-05T09:58:00.000Z' } }));
  await page.goto('/');
  await expect(page.locator('#noticias').getByRole('heading', { name: title, exact: true })).toBeVisible();
  expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), 'sin scroll horizontal').toBe(320);

  // Las tarjetas de cristal no se salen del marco de la foto (que recorta lo que sobra) y sus textos se leen enteros.
  const hero = page.locator('section[aria-labelledby="hero-h"]');
  await expect(hero).toContainText('26 km/h');
  const cut = await hero.evaluate((h) => {
    const frame = h.querySelector('[data-hero-bar]')!.parentElement!.getBoundingClientRect();
    return [...h.querySelectorAll('.glass, .glass-dark, .glass p, .glass button')]
      .filter((el) => el.getClientRects().length && (el.getBoundingClientRect().right > frame.right + 1 || (el.tagName === 'P' && el.scrollWidth > el.clientWidth + 1)))
      .map((el) => el.textContent!.trim().slice(0, 30) || el.className.slice(0, 30));
  });
  expect.soft(cut).toEqual([]);

  // El texto del botón de la barra de abajo cabe dentro del botón.
  await expect(async () => {
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await expect(page.locator('nav[aria-label="Acción principal"]')).not.toHaveAttribute('inert', /.*/, { timeout: 500 });
  }).toPass();
  const link = page.locator('nav[aria-label="Acción principal"]').getByRole('link');
  expect.soft(await link.evaluate((a) => a.scrollWidth <= a.clientWidth), await link.innerText()).toBe(true);
});

test('el dato del viento sale en una línea («26 km/h») en móvil y ordenador', async ({ page }) => {
  // `p { text-wrap: pretty }` anulaba `whitespace-nowrap`: «26» y «km/h» salían en dos líneas a cualquier ancho.
  await page.route('**/api/tiempo', (r) => r.fulfill({ json: { temperature: 15, code: 1, windSpeed: 26, windGusts: 48, windFrom: 306, waveHeight: 1, sunset: null, updatedAt: new Date().toISOString() } }));
  for (const width of [320, 360, 390, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const value = page.locator('.glass p', { hasText: /^26 km\/h$/ });
    await expect(value).toBeVisible();
    const lines = await value.evaluate((p) => { const r = document.createRange(); r.selectNodeContents(p); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; });
    expect.soft(lines, `a ${width} px`).toBe(1);
    expect.soft(await value.evaluate((p) => p.scrollWidth <= p.clientWidth), `cabe en su columna a ${width} px`).toBe(true);
  }
});
