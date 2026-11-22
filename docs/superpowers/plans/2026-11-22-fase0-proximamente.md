# FormenteraHub Fase 0 — Página "Próximamente" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar en formenterahub.com una página "Próximamente" con tres formularios (Busco trabajo / Busco personal / Tengo un negocio) que guardan las solicitudes en una base de datos que luego reutilizará la web completa.

**Architecture:** Next.js (App Router) desplegado en Vercel. Cada formulario es una página con un Server Action que valida con zod y guarda en Supabase (Postgres); los CVs van a un bucket privado de Supabase Storage. El fundador consulta las solicitudes en el panel de Supabase (el panel propio llega en la fase de la web completa) y recibe un email por cada solicitud nueva.

**Tech Stack:** Next.js 16 App Router + TypeScript, Tailwind CSS, zod, @supabase/supabase-js, Resend (email), Vitest, Playwright. Node 24.

**Spec:** `docs/specs/2026-11-22-formenterahub-design.md` (sección 13, Fase 0)

## Global Constraints

- Idioma de la interfaz: castellano. Código y commits en inglés.
- Marca: "FormenteraHub". La protagonista es la isla; ningún nombre ni cara del fundador en la página.
- Botones exactos de la portada: **"Busco trabajo"**, **"Busco personal"**, **"Tengo un negocio"** (subtítulo: "Quiero más clientes o publicitarme").
- Todos los formularios exigen la casilla de consentimiento: "He leído y acepto la política de privacidad" con enlace a `/privacidad`.
- CV opcional; formatos PDF, DOC, DOCX, JPG, PNG; máximo 5 MB; bucket **privado**.
- Teléfonos: aceptar formato internacional (+34, +39, +44…), 9–15 dígitos ignorando espacios, guiones y paréntesis.
- Coste: solo planes gratuitos (Vercel Hobby, Supabase Free, Resend Free).
- Móvil primero: todo usable a 360 px de ancho.
- Antes de instalar dependencias o crear cuentas externas, pedir confirmación al usuario (preferencia global).

## Review Focus

1. **CV demasiado grande o de tipo no permitido** → mensaje claro en castellano, no error genérico ni subida parcial. (Test en Task 2 y Task 4.)
2. **Bots de spam rellenando formularios** → campo trampa oculto (`website`); si viene relleno se responde "ok" sin guardar. (Test en Task 3.)
3. **Fallo de la base de datos o de Resend** → si falla la BD, el usuario ve "No se ha podido enviar, inténtalo de nuevo" y lo escrito se conserva; si solo falla el email, la solicitud se guarda igualmente. (Test en Task 3.)
4. **Teléfonos italianos/ingleses y con espacios** → se aceptan y se guardan normalizados (`+39 333 123 4567` → `+393331234567`). (Test en Task 2.)
5. **Misma persona se apunta dos veces** → se permite (puede cambiar datos); no rompe. (Test en Task 3.)

---

## File Structure

```
app/
  layout.tsx                 metadatos, fuente, Tailwind
  page.tsx                   portada "Próximamente" con los 3 botones
  trabajo/page.tsx           formulario candidato
  personal/page.tsx          formulario negocio que busca personal
  negocio/page.tsx           formulario negocio que quiere clientes/publicidad
  gracias/page.tsx           confirmación tras enviar
  privacidad/page.tsx        política de privacidad
  actions.ts                 Server Actions de los 3 formularios
components/
  Field.tsx                  input/label/error reutilizable
  ConsentCheckbox.tsx        casilla RGPD
  SubmitButton.tsx           botón con estado "Enviando…"
lib/
  schemas.ts                 esquemas zod + listas de opciones
  phone.ts                   normalizePhone
  submissions.ts             saveCandidate / saveHiringRequest / saveBusinessLead / uploadCv
  notify.ts                  notifyFounder (Resend)
  supabase.ts                cliente servidor (service role)
supabase/migrations/0001_init.sql
tests/unit/*.test.ts
tests/e2e/landing.spec.ts
```

---

### Task 1: Proyecto base y portada

**Files:**
- Create: proyecto Next.js en la raíz, `app/layout.tsx`, `app/page.tsx`, `app/privacidad/page.tsx`, `app/gracias/page.tsx`, `tests/e2e/landing.spec.ts`, `.gitignore`

**Interfaces:**
- Produces: rutas `/trabajo`, `/personal`, `/negocio` enlazadas desde la portada; `/gracias?tipo=trabajo|personal|negocio`.

- [ ] **Step 1:** Confirmar con el usuario la instalación de dependencias. Luego `git init` y `npx create-next-app@latest . --ts --tailwind --app --eslint --no-src-dir --import-alias "@/*" --use-npm --yes` (el directorio ya contiene `docs/`; si el comando se niega, crear en carpeta temporal y mover).
- [ ] **Step 2:** Instalar dev deps: `npm i -D vitest @playwright/test` y `npx playwright install chromium`.
- [ ] **Step 3: Write the failing e2e test** `tests/e2e/landing.spec.ts`:

```ts
test('portada muestra los 3 botones y enlaza bien', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('FormenteraHub');
  await expect(page.getByText('Próximamente')).toBeVisible();
  for (const [label, href] of [['Busco trabajo','/trabajo'],['Busco personal','/personal'],['Tengo un negocio','/negocio']]) {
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
```

- [ ] **Step 4:** Run `npx playwright test tests/e2e/landing.spec.ts` → FAIL.
- [ ] **Step 5:** Implementar portada. Copy fija: H1 "FormenteraHub"; subtítulo "Todo lo útil de Formentera en un solo sitio: trabajo, vivienda, eventos, planes y más. Todo el año."; etiqueta "Próximamente"; texto "Apúntate ya y serás de los primeros." Tres tarjetas-botón grandes. Pie con enlace "Política de privacidad" e iconos a Instagram/TikTok `@formenterahub`. `/gracias` muestra "¡Recibido! Te contactaremos cuando abramos." y enlace a Instagram. `/privacidad`: responsable (FormenteraHub, email de contacto vía `CONTACT_EMAIL`), finalidad (contactar y, en candidatos, compartir el perfil con negocios de Formentera que buscan personal), conservación (hasta que se pida el borrado o 2 años), derechos (acceso, rectificación, borrado escribiendo al email).
- [ ] **Step 6:** Run e2e → PASS.
- [ ] **Step 7:** Commit `feat: coming-soon landing with three entry points`.

### Task 2: Validación (esquemas y teléfonos)

**Files:**
- Create: `lib/phone.ts`, `lib/schemas.ts`, `tests/unit/phone.test.ts`, `tests/unit/schemas.test.ts`, `vitest.config.ts`

**Interfaces:**
- Produces:
  - `normalizePhone(raw: string): string | null` — devuelve `+` y dígitos; asume `+34` si son 9 dígitos sin prefijo; `null` si no es válido.
  - `candidateSchema`, `hiringSchema`, `businessLeadSchema` (zod) y tipos `CandidateInput`, `HiringInput`, `BusinessLeadInput`.
  - `validateCvFile(file: File | null): { ok: true } | { ok: false; error: string }`
  - Listas: `JOB_ROLES`, `LANGUAGES`, `BUSINESS_TYPES`, `LEAD_INTERESTS`.

Valores fijos:
- `JOB_ROLES`: Camarero/a, Barra, Cocinero/a, Ayudante de cocina, Friegaplatos, Recepción, Limpieza, Dependiente/a, Socorrista, Mantenimiento, Monitor/a de actividades, Otro.
- `LANGUAGES`: Castellano, Catalán, Inglés, Italiano, Alemán, Francés, Otro.
- `BUSINESS_TYPES`: Restaurante, Chiringuito, Bar/Café, Hotel/Alojamiento, Actividad/Excursión, Alquiler (motos, coches, barcos), Tienda, Servicios, Otro.
- `LEAD_INTERESTS`: Aparecer en el mapa, Ficha destacada, Publicidad en Instagram/TikTok, Publicar ofertas de empleo, Otro.
- Candidato: `name` (2–80), `email`, `phone`, `roles` (≥1 de JOB_ROLES), `languages` (≥1), `experience` (≤1000, opcional), `availableFrom` (fecha), `fullSeason` (bool), `housing` ('tengo'|'no_tengo'|'busco'), `consent` literal true.
- Busco personal: `businessName`, `contactName`, `phone`, `email`, `businessType` (BUSINESS_TYPES), `rolesNeeded` (≥1 de JOB_ROLES), `headcount` (1–50), `startDate`, `offersHousing` (bool), `notes` (≤1000, opcional), `consent`.
- Tengo un negocio: `businessName`, `contactName`, `phone`, `email`, `businessType`, `webOrInstagram` (opcional, ≤200), `interests` (≥1 de LEAD_INTERESTS), `message` (≤1000, opcional), `consent`.
- Todos: `website` (honeypot) opcional.
- Mensajes de error en castellano (p. ej. "Escribe un teléfono válido", "Elige al menos un puesto").

- [ ] **Step 1: Write failing tests:**

```ts
expect(normalizePhone('+39 333 123 4567')).toBe('+393331234567');
expect(normalizePhone('971 32 12 34')).toBe('+34971321234');
expect(normalizePhone('(+44) 7700-900123')).toBe('+447700900123');
expect(normalizePhone('123')).toBeNull();
expect(candidateSchema.safeParse({...validCandidate, consent: false}).success).toBe(false);
expect(candidateSchema.safeParse({...validCandidate, roles: []}).success).toBe(false);
expect(candidateSchema.parse(validCandidate).phone).toBe('+34600111222');
expect(validateCvFile(fakeFile('cv.pdf','application/pdf', 6*1024*1024))).toEqual({ ok:false, error:'El CV no puede superar 5 MB' });
expect(validateCvFile(fakeFile('cv.exe','application/x-msdownload', 1000))).toEqual({ ok:false, error:'Formato no permitido. Usa PDF, Word o imagen' });
expect(validateCvFile(null)).toEqual({ ok:true });
```
(más un caso válido y uno inválido por cada uno de `hiringSchema` y `businessLeadSchema`).

- [ ] **Step 2:** `npx vitest run tests/unit` → FAIL.
- [ ] **Step 3:** Implementar `lib/phone.ts` y `lib/schemas.ts` (el campo `phone` usa `z.string().transform(normalizePhone).refine(Boolean)`).
- [ ] **Step 4:** `npx vitest run tests/unit` → PASS.
- [ ] **Step 5:** Commit `feat: form validation schemas and phone normalization`.

### Task 3: Base de datos, guardado y aviso al fundador

**Files:**
- Create: `supabase/migrations/0001_init.sql`, `lib/supabase.ts`, `lib/submissions.ts`, `lib/notify.ts`, `app/actions.ts`, `tests/unit/actions.test.ts`, `.env.example`

**Interfaces:**
- Consumes: esquemas y `validateCvFile` de Task 2.
- Produces:
  - Tablas `candidates`, `hiring_requests`, `business_leads` (columnas = campos de Task 2 en snake_case + `id uuid default gen_random_uuid()`, `created_at timestamptz default now()`, `status text default 'nuevo'`; `candidates.cv_path text null`). RLS activado sin políticas públicas (solo service role escribe/lee). Bucket privado `cvs`.
  - `saveCandidate(input: CandidateInput, cv: File | null): Promise<void>`, `saveHiringRequest(input: HiringInput): Promise<void>`, `saveBusinessLead(input: BusinessLeadInput): Promise<void>` — lanzan error si falla la BD.
  - `notifyFounder(kind: 'trabajo'|'personal'|'negocio', summary: string): Promise<void>` — nunca lanza; registra el error.
  - Server Actions `submitCandidate`, `submitHiring`, `submitBusinessLead` con firma `(prev: FormState, formData: FormData) => Promise<FormState>`, donde `FormState = { status: 'idle'|'error'; errors?: Record<string,string>; message?: string; values?: Record<string,unknown> }`; en éxito hacen `redirect('/gracias?tipo=…')`.
- Env: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `FOUNDER_EMAIL`, `CONTACT_EMAIL`.

- [ ] **Step 1: Write failing tests** (mock de `lib/submissions` y `lib/notify` con `vi.mock`):
  - `submitCandidate` con datos válidos → llama `saveCandidate` una vez y redirige a `/gracias?tipo=trabajo`.
  - con `website` relleno → no llama `saveCandidate` y redirige a `/gracias?tipo=trabajo`.
  - si `saveCandidate` lanza → devuelve `{ status:'error', message:'No se ha podido enviar, inténtalo de nuevo', values }` con los valores enviados.
  - si `notifyFounder` falla → igualmente redirige (guardado ok).
  - CV de 6 MB → `errors.cv === 'El CV no puede superar 5 MB'` y no guarda.
  - dos envíos con el mismo email → ambos llaman `saveCandidate`.
  - Casos equivalentes mínimos (válido + error de BD) para `submitHiring` y `submitBusinessLead`.
- [ ] **Step 2:** `npx vitest run tests/unit/actions.test.ts` → FAIL.
- [ ] **Step 3:** Escribir la migración SQL; implementar `lib/supabase.ts`, `lib/submissions.ts` (sube el CV a `cvs/{uuid}-{nombre-saneado}` antes de insertar), `lib/notify.ts` (email "Nueva solicitud: {kind}" con el resumen), `app/actions.ts`.
- [ ] **Step 4:** `npx vitest run` → PASS.
- [ ] **Step 5:** Commit `feat: persist signups to Supabase and notify founder`.

### Task 4: Los tres formularios

**Files:**
- Create: `components/Field.tsx`, `components/ConsentCheckbox.tsx`, `components/SubmitButton.tsx`, `app/trabajo/page.tsx`, `app/personal/page.tsx`, `app/negocio/page.tsx`, `tests/e2e/forms.spec.ts`

**Interfaces:**
- Consumes: Server Actions y `FormState` de Task 3; listas de Task 2.

Títulos fijos: `/trabajo` "Busco trabajo en Formentera"; `/personal` "Busco personal para mi negocio" (intro: "Cuéntanos qué necesitas y te enviaremos candidatos filtrados."); `/negocio` "Quiero más clientes" (intro: "Aparece en el mapa de FormenteraHub, destaca tu negocio o anúnciate en nuestras redes.").

- [ ] **Step 1: Write failing e2e tests** (con `E2E_FAKE_BACKEND=1`, que hace que `lib/submissions` y `lib/notify` usen implementaciones en memoria):
  - Rellenar `/trabajo` válido con CV PDF pequeño → URL `/gracias?tipo=trabajo` y texto "¡Recibido!".
  - Enviar `/trabajo` sin consentimiento → error visible junto a la casilla y los demás campos conservan lo escrito.
  - Subir CV de 6 MB → texto "El CV no puede superar 5 MB".
  - `/personal` y `/negocio` válidos → `/gracias?tipo=personal` / `?tipo=negocio`.
  - El campo `website` no es visible (`toBeHidden`).
- [ ] **Step 2:** `npx playwright test tests/e2e/forms.spec.ts` → FAIL.
- [ ] **Step 3:** Implementar formularios con `useActionState`; selección múltiple con casillas; honeypot oculto con CSS y `tabIndex={-1}` `autoComplete="off"`; añadir el modo `E2E_FAKE_BACKEND` en `lib/submissions.ts`/`lib/notify.ts`.
- [ ] **Step 4:** `npx playwright test` y `npx vitest run` → PASS.
- [ ] **Step 5:** Commit `feat: candidate, hiring and business lead forms`.

### Task 5: Puesta en marcha

**Files:**
- Create: `README.md` (cómo ver las solicitudes en Supabase y cómo descargar un CV)

- [ ] **Step 1:** Con confirmación del usuario: crear proyecto en Vercel, añadir Supabase desde Vercel Marketplace, ejecutar `0001_init.sql`, crear bucket privado `cvs`, crear cuenta Resend y configurar variables de entorno (`vercel env`).
- [ ] **Step 2:** Desplegar y conectar el dominio formenterahub.com (+ redirección de formenterahub.es).
- [ ] **Step 3:** Prueba real en producción desde el móvil: enviar un formulario de cada tipo → aparecen en las 3 tablas, el CV en el bucket y llegan 3 emails a `FOUNDER_EMAIL`. Borrar las filas de prueba.
- [ ] **Step 4:** Commit `docs: how to review signups`.
