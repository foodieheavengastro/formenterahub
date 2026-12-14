# FormenteraHub

Web: https://formenterahub.vercel.app (fase 0: página "Próximamente").

## Ver quién se ha apuntado

1. Entra en Supabase → proyecto **formenterahub** → **Table Editor**.
2. Tablas:
   - `candidates`: personas que buscan trabajo.
   - `hiring_requests`: negocios que buscan personal.
   - `business_leads`: negocios que quieren más clientes o publicidad.
   - `event_submissions`: eventos enviados desde «Publicar mi evento» (`/negocio/evento`). Entran como `pendiente`; cámbialo a `aprobado` o `rechazado` al revisarlo. Los `aprobado` salen solos en la Agenda, en el panel «Próximos eventos» y en el asistente en menos de una hora (sin teléfono ni email del organizador).
3. La columna `status` empieza en `nuevo` (en eventos, `pendiente`); cámbiala (p. ej. `contactado`) para llevar el seguimiento.

Además, cada solicitud nueva te llega por email (variable `FOUNDER_EMAIL`).

## Descargar un CV

Supabase → **Storage** → bucket `cvs` (privado) → busca el archivo cuyo nombre aparece en la columna `cv_path` del candidato → **Download**.

## Borrar los datos de alguien (RGPD)

Borra su fila en la tabla y, si es candidato, su archivo en el bucket `cvs`.

## Desarrollo

```bash
npm run dev          # http://localhost:3000
npx vitest run       # tests de lógica
npx playwright test  # tests de navegador (usa E2E_FAKE_BACKEND=1, no toca la base de datos)
npx vercel deploy --prod
```

Variables de entorno (en Vercel → Settings → Environment Variables): ver `.env.example`.
`E2E_FAKE_BACKEND` **nunca** debe estar activa en producción: descarta las solicitudes.
