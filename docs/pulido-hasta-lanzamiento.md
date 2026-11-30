# Pulido hasta el lanzamiento (antes de Navidad 2026)

Se trabaja por sesiones: en cada una, «sigue puliendo» = una ronda de revisar, mejorar, probar y enseñar.
Al terminar cada ronda se tacha lo hecho y se añade lo nuevo que salga.

## Decidir ya
- [x] Restaurantes: abiertos primero (sección, portada y asistente), 28-11-2026.
- [x] Tipografía nueva: A «Arquitectura» (Syne + DM Sans), aplicada el 28-11-2026.

## Imprescindible antes de lanzar
- [ ] Hacer commit del rediseño actual y de lo del 29-11 (sigue sin guardar en git: la tarea automática no tiene terminal en el PC, solo puede leer y escribir archivos).
- [x] ~~Eventos de negocios: que «Publicar mi evento» guarde el evento para revisarlo a mano~~, 29-11-2026. Formulario en `/negocio/evento`, tabla `event_submissions` (estado `pendiente`), aviso por email y tests.
- [ ] **Aplicar la migración** `supabase/migrations/0003_event_submissions.sql` en Supabase (SQL Editor) antes de desplegar. Sin ella, el formulario de eventos da error al enviar.
- [x] ~~Que los eventos aprobados salgan solos en la Agenda~~, 29-11-2026. Al marcar `aprobado` en Supabase salen en la sección Agenda en menos de una hora (sin teléfono ni email). Aún no salen en el panel «Próximos eventos» ni en el asistente.
- [x] ~~Revisar las fechas de la Agenda con el programa del Consell~~, 29-11-2026. Sant Francesc (3 de diciembre) es correcto; añadidas 8 citas de Navidad 2026-27 con su fuente, que desaparecen solas cuando pasan.
- [ ] Horario de la cabalgata de Reyes (5 de enero): aún sin publicar. Añadirlo cuando salga.
- [ ] Comprobar en un móvil real: portada, asistente, mapa del viento y formularios.
- [ ] Textos legales: responsable con nombre y NIF (`LEGAL_OWNER`) en la política de privacidad.
- [ ] Horarios reales de restaurantes: crear clave de Google Places (API nueva) y ponerla como `GOOGLE_PLACES_API_KEY` en Vercel. Con ella sale «Abierto ahora · cierra a las…».
- [ ] Más sitios abiertos en invierno: hoy solo Can Rafalet y Bar Centro abren todo el año en la lista (10 sitios, casi todos de temporada). 29-11: no hay ninguna lista de 2026-27; la de PIME Formentera (oct-2024) es candidata pero está **sin verificar** (La Mota, Luzz de Luna, Blue Bar, Sa Garrafa, Trastienda, Indiscret, Es Mares, Bar Verdera…). Confirmar con Google Places o llamando.
- [ ] Publicar en Instagram la serie nueva (`content/instagram/lanzamiento/`), después de desplegar la web nueva.
- [ ] Desplegar en Vercel y probar en producción (noticias, tiempo, formularios).

- [x] ~~Scroll horizontal en el móvil con nombres de evento largos~~ (panel «Próximos eventos»), 29-11-2026. El test de «sin scroll horizontal» ahora mide después de cargar, que es cuando aparecía.

## Muy recomendable
- [ ] Móvil: la sección «Planes y rincones» son más de 14 tarjetas grandes seguidas (mucho scroll). Propuesta: carrusel horizontal o «Ver más» a partir de la 4.ª. Necesita el visto bueno de Quico.
- [ ] Fotos propias o cedidas por negocios para sustituir las de Wikimedia (sobre todo restaurantes).
- [x] ~~Más fuentes de noticias: buscar el feed actual del Consell~~, 29-11-2026. Añadido el de la Sala de premsa (`saladepremsa.consellformentera.com/feed/`), que publica poco. La agenda del Consell (agendaformentera.cat) no tiene RSS ni iCal.
- [ ] Dominio propio (formenterahub.com) y email de contacto.
- [ ] Pasar `/impeccable critique` y `/impeccable audit` sobre la portada nueva.

## Después del lanzamiento
- [ ] Versiones en inglés, italiano y catalán.
- [ ] Asistente con IA para preguntas libres (necesita clave de API y tiene coste).
- [ ] Avisos de la comunidad: medusas, posidonia y parking en cada playa (necesita tabla en Supabase).
- [ ] Vivienda y segunda mano.
