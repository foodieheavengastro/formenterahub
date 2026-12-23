import { test, expect, type Page } from '@playwright/test';

async function fillCandidate(page: Page) {
  await page.goto('/trabajo');
  await page.getByLabel('Nombre y apellidos').fill('Ana López');
  await page.getByLabel('Email').fill('ana@example.com');
  await page.getByLabel('Teléfono / WhatsApp').fill('+39 333 123 4567');
  await page.getByLabel('Camarero/a').check();
  await page.getByLabel('Castellano').check();
  await page.getByLabel('Disponible desde').fill('2027-04-01');
  await page.getByLabel('Toda la temporada').selectOption('si');
  await page.getByLabel('Alojamiento').selectOption('busco');
}

test('candidato válido con CV llega a gracias', async ({ page }) => {
  await fillCandidate(page);
  await page.getByLabel(/CV/).setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test') });
  await page.getByLabel(/política de privacidad/).check();
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page).toHaveURL(/\/gracias\?tipo=trabajo/);
  await expect(page.getByRole('heading', { name: '¡Recibido!' })).toBeVisible();
});

test('sin consentimiento muestra error y conserva lo escrito', async ({ page }) => {
  await fillCandidate(page);
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByText('Tienes que aceptar la política de privacidad')).toBeVisible();
  await expect(page.getByLabel('Nombre y apellidos')).toHaveValue('Ana López');
  await expect(page.getByLabel('Camarero/a')).toBeChecked();
});

test('CV de 5 MB muestra error', async ({ page }) => {
  await fillCandidate(page);
  await page.getByLabel(/CV/).setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(5 * 1024 * 1024) });
  await expect(page.getByText('El CV no puede superar 4 MB')).toBeVisible();
});

test('busco personal válido llega a gracias', async ({ page }) => {
  await page.goto('/personal');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Busco personal para mi negocio');
  await page.getByLabel('Nombre del negocio').fill('Chiringuito Sol');
  await page.getByLabel('Persona de contacto').fill('Pep');
  await page.getByLabel('Teléfono / WhatsApp').fill('971000000');
  await page.getByLabel('Email').fill('pep@example.com');
  await page.getByLabel('Tipo de negocio').selectOption('Chiringuito');
  await page.getByLabel('Barra').check();
  await page.getByLabel('¿Cuántas personas?').fill('2');
  await page.getByLabel('Fecha de incorporación').fill('2027-05-01');
  await page.getByLabel('¿Ofreces alojamiento?').selectOption('no');
  await page.getByLabel(/política de privacidad/).check();
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page).toHaveURL(/\/gracias\?tipo=personal/);
});

test('tengo un negocio válido llega a gracias', async ({ page }) => {
  await page.goto('/negocio');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quiero más clientes');
  await page.getByLabel('Nombre del negocio').fill('Motos Sa Savina');
  await page.getByLabel('Persona de contacto').fill('Laura');
  await page.getByLabel('Teléfono / WhatsApp').fill('600111222');
  await page.getByLabel('Email').fill('l@example.com');
  await page.getByLabel('Tipo de negocio').selectOption('Tienda');
  await page.getByLabel('Aparecer en el mapa').check();
  await page.getByLabel(/política de privacidad/).check();
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page).toHaveURL(/\/gracias\?tipo=negocio/);
});

test('publicar mi evento: desde la Agenda llega al formulario y termina en gracias', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Publicar mi evento' }).click();
  await expect(page).toHaveURL(/\/negocio\/evento$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Publicar mi evento');
  await page.getByLabel('Nombre del evento').fill('Concierto de Nadal');
  await page.getByLabel('Fecha').fill('2026-12-19');
  await page.getByLabel('Hora de inicio (opcional)').fill('20:30');
  await page.getByLabel('Lugar').fill('Plaza de Sant Francesc');
  await page.getByLabel('¿De qué va?').fill('Concierto gratuito de villancicos con el coro del pueblo.');
  await page.getByLabel('Persona de contacto').fill('Marga');
  await page.getByLabel('Teléfono / WhatsApp').fill('600222333');
  await page.getByLabel('Email').fill('marga@example.com');
  await page.getByLabel(/política de privacidad/).check();
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page).toHaveURL(/\/gracias\?tipo=evento/);
  await expect(page.getByText('Revisaremos tu evento a mano')).toBeVisible();
});

test('campo trampa no visible', async ({ page }) => {
  await page.goto('/trabajo');
  await expect(page.locator('input[name="website"]')).toBeHidden();
});

test('tras un error se mantiene la casilla y se avisa de volver a adjuntar el CV', async ({ page }) => {
  await fillCandidate(page);
  await page.getByLabel('Email').fill('no-es-email');
  await page.getByLabel(/CV/).setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test') });
  await page.getByLabel(/política de privacidad/).check();
  await page.locator('form').evaluate((f: HTMLFormElement) => f.setAttribute('novalidate', ''));
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByText('Escribe un email válido')).toBeVisible();
  await expect(page.getByLabel(/política de privacidad/)).toBeChecked();
  await expect(page.getByText('Vuelve a adjuntar tu CV')).toBeVisible();
});

// Accesibilidad de los formularios (WCAG 2.1 AA), 20-12-2026.
test.describe('accesibilidad de los formularios', () => {
  test('tras enviar con errores, el primer campo con error tiene el foco y anuncia su error', async ({ page }) => {
    await fillCandidate(page);
    await page.getByLabel('Email').fill('no-es-email');
    await page.locator('form').evaluate((f: HTMLFormElement) => f.setAttribute('novalidate', ''));
    await page.getByRole('button', { name: 'Enviar' }).click();
    const email = page.getByLabel('Email');
    await expect(email).toBeFocused();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toHaveAccessibleDescription(/Escribe un email válido/);
    // Los campos correctos no se marcan como inválidos.
    await expect(page.getByLabel('Nombre y apellidos')).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('la casilla de privacidad y los grupos de casillas anuncian su error', async ({ page }) => {
    await page.goto('/trabajo');
    await page.locator('form').evaluate((f: HTMLFormElement) => f.setAttribute('novalidate', ''));
    await page.getByRole('button', { name: 'Enviar' }).click();
    await expect(page.getByLabel(/política de privacidad/)).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByLabel(/política de privacidad/)).toHaveAccessibleDescription(/Tienes que aceptar la política de privacidad/);
    await expect(page.getByRole('group', { name: '¿Qué puestos te interesan?' })).toHaveAccessibleDescription(/Elige al menos un puesto/);
  });

  test('las pistas de los campos forman parte de su descripción', async ({ page }) => {
    await page.goto('/trabajo');
    await expect(page.getByLabel('Teléfono / WhatsApp')).toHaveAccessibleDescription(/Si no es español, con prefijo/);
    await expect(page.getByLabel('Experiencia (opcional)')).toHaveAccessibleDescription(/Dónde has trabajado/);
  });

  test('los datos de contacto se pueden autocompletar (WCAG 1.3.5)', async ({ page }) => {
    await page.goto('/trabajo');
    await expect(page.getByLabel('Nombre y apellidos')).toHaveAttribute('autocomplete', 'name');
    await expect(page.getByLabel('Email')).toHaveAttribute('autocomplete', 'email');
    await expect(page.getByLabel('Teléfono / WhatsApp')).toHaveAttribute('autocomplete', 'tel');
    for (const path of ['/personal', '/negocio']) {
      await page.goto(path);
      await expect(page.getByLabel('Nombre del negocio')).toHaveAttribute('autocomplete', 'organization');
      await expect(page.getByLabel('Persona de contacto')).toHaveAttribute('autocomplete', 'name');
    }
    await page.goto('/negocio/evento');
    await expect(page.getByLabel('Persona de contacto')).toHaveAttribute('autocomplete', 'name');
    await expect(page.getByLabel('Email')).toHaveAttribute('autocomplete', 'email');
  });

  test('el enlace a la política de privacidad avisa de que se abre en otra pestaña', async ({ page }) => {
    await page.goto('/trabajo');
    await expect(page.getByRole('link', { name: /política de privacidad.*otra pestaña/ })).toBeVisible();
  });
});
