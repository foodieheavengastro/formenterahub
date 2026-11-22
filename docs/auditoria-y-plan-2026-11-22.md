# FormenteraHub: auditoría y plan (22-11-2026)

## Dónde estamos

| Pieza | Estado |
|---|---|
| Web "Próximamente" | Publicada en formenterahub.vercel.app, con 3 formularios. Guarda en Supabase (UE) y avisa por email. 43 tests de lógica y 15 de navegador. |
| Identidad | Logo del faro, paleta petróleo/turquesa/naranja, tipografía Plus Jakarta Sans |
| Instagram | @formenterahub (antes @cookingdudeslab), 218 seguidores heredados, 0 publicaciones |
| Contenido | 6 publicaciones de lanzamiento listas, sin publicar (`content/instagram/out`) |
| Coste mensual | 0 € (planes gratuitos) |

## Mejoras hechas en esta revisión

- **Fallo real arreglado:** algunos CV (.docx desde ciertos navegadores) se rechazaban al subirlos. Corregido y comprobado en producción.
- Política de privacidad completa según el RGPD: base legal, destinatarios, proveedores, plazo, derechos y AEPD.
- SEO: título y descripción propios en cada página, sitemap y robots.
- La portada explica qué vas a encontrar y por qué fiarte.
- Seguridad: límite de 4 MB y solo PDF, Word o imagen también en el almacenamiento. El modo de pruebas no se puede activar en producción. El email de aviso tiene un tiempo máximo.
- Mensajes de error 100 % en castellano. El teléfono indica que hay que poner prefijo si no es español.
- El enlace a TikTok se ha quitado hasta que exista la cuenta.
- Publicaciones: textos más prudentes (sin promesas que no podamos cumplir) y logo visible en los fondos oscuros.

## Riesgos (de mayor a menor)

1. **Seguidores de Instagram que no son el público.** Los 218 seguidores vienen de una cuenta de cocina. El alcance inicial será bajo y puede confundir. *Qué hacer:* no pasa nada, pero el crecimiento tiene que venir de tus contactos (ver plan) y no de esos seguidores.
2. **Intermediación laboral sin registro.** Cobrar por seleccionar candidatos puede requerir la declaración como agencia de colocación (SEPE). Decidiste esperar. *Qué hacer:* antes del **primer cobro** por selección, revisarlo (es un trámite gratuito).
3. **Responsable legal sin identificar.** La política de privacidad dice "FormenteraHub", pero el RGPD pide nombre y NIF de la persona responsable. *Qué hacer:* si quieres, se añade con la variable `LEGAL_OWNER` en Vercel (por ejemplo "Nombre Apellido, NIF ...").
4. **Email personal público.** Es temporal hasta tener dominio. Con el dominio: hola@formenterahub.com reenviado a tu Gmail.
5. **Spam en los formularios.** Solo hay trampa para bots. Si llega spam, se añade un captcha invisible.
6. **Dependencia de planes gratuitos.** Supabase pausa los proyectos gratis tras unos días sin actividad. Con solicitudes entrando no pasa, pero conviene entrar al panel de vez en cuando.

## Monetización: precios orientativos (hipótesis a validar con tus contactos)

| Servicio | Para quién | Precio de partida a probar |
|---|---|---|
| Selección de personal | Restaurantes, chiringuitos, hoteles | 100–200 € por puesto cubierto (pago solo si contratan) |
| Oferta de empleo destacada | Negocios | 20–30 € por oferta |
| Ficha destacada en el mapa | Negocios turísticos | 20–40 € al mes en temporada |
| Post patrocinado en redes | Negocios | 50–100 € por post (subir con la audiencia) |

Son cifras de arranque, no de mercado: **pregunta a 5 de tus contactos cuánto pagarían** antes de fijarlas. "Pago solo si contratan" quita miedo al primer cliente.

## Plan de 30 días

**Semana 1: contactos**
- Escribir por WhatsApp a 20 dueños de restaurantes y chiringuitos que conozcas: *"Estoy montando FormenteraHub, una web para conectar negocios de la isla con trabajadores para la temporada. ¿Te apunto para pasarte candidatos filtrados? Es un formulario de 1 minuto: formenterahub.vercel.app/personal"*
- Objetivo: **10 negocios apuntados** en "Busco personal".

**Semana 2: candidatos**
- Publicar las 6 publicaciones (cuando las apruebes).
- Compartir "Busco trabajo" en los grupos de Facebook y Telegram de trabajo en Formentera e Ibiza (sin spamear: un post por grupo).
- Objetivo: **50 candidatos**.

**Semana 3: primer valor**
- Con los negocios y candidatos que haya, hacer las **primeras 3 selecciones gratis** a cambio de una opinión o testimonio.
- 2 publicaciones por semana (contenido útil: checklists, avisos de la isla).

**Semana 4: decidir**
- Mirar los números y elegir qué construir primero en la web completa. La publicación 06 ("¿qué problema arreglarías?") ayuda a decidirlo.
- Si hay tracción, comprar el dominio (17 €).

## Métricas que importan

- Negocios apuntados en "Busco personal" (la más importante: son los que pagan).
- Candidatos apuntados, y cuántos con CV.
- Negocios en "Tengo un negocio".
- Seguidores de Instagram que **son de la isla** (no el total).

## Decisiones pendientes tuyas

1. Publicar las 6 publicaciones: cuándo y cómo (todas o una al día).
2. Añadir tu nombre y NIF como responsable en la política de privacidad (`LEGAL_OWNER`).
3. Crear TikTok @formenterahub.
4. En la app de Instagram: añadir el enlace clicable y cambiar la categoría "Chef".
5. Validar los precios con 5 contactos.
