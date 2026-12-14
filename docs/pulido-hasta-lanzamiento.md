# Pulido hasta el lanzamiento (antes de Navidad 2026)

Se trabaja por sesiones: en cada una, «sigue puliendo» = una ronda de revisar, mejorar, probar y enseñar.
Al terminar cada ronda se tacha lo hecho y se añade lo nuevo que salga.

## Decidir ya
- [x] Restaurantes: abiertos primero (sección, portada y asistente), 28-11-2026.
- [x] Tipografía nueva: A «Arquitectura» (Syne + DM Sans), aplicada el 28-11-2026.

## Imprescindible antes de lanzar
- [x] ~~Hacer commit del rediseño actual y de lo del 29-11, 30-11, 01-12 y 04-12~~, 14-12-2026 (commit `88ae747`, con todos los tests en verde). **Falta una copia fuera del PC**: el repo no tiene `remote` (ni GitHub ni otro). Crear un repo privado y hacer `git push`. (Nota del 14-12, 2.ª sesión: a las 16:53 apareció un `remote "origin"` en `.git/config`; desde aquí no se puede saber si ya se ha subido algo.)
- [ ] Hacer commit de la 2.ª sesión del 14-12 («Estos días» en la Agenda, Mercat de Nadal y exposición colectiva corregida). Esa sesión no tenía terminal en el PC: los archivos están escritos, pero sin commit.
- [x] ~~Eventos de negocios: que «Publicar mi evento» guarde el evento para revisarlo a mano~~, 29-11-2026. Formulario en `/negocio/evento`, tabla `event_submissions` (estado `pendiente`), aviso por email y tests.
- [ ] **Aplicar la migración** `supabase/migrations/0003_event_submissions.sql` en Supabase (SQL Editor) antes de desplegar. Sin ella, el formulario de eventos da error al enviar.
- [x] ~~Que los eventos aprobados salgan solos en la Agenda~~, 29-11-2026. Al marcar `aprobado` en Supabase salen en la sección Agenda en menos de una hora (sin teléfono ni email). Desde el 30-11-2026 también salen en el panel «Próximos eventos» y en el asistente (`/api/eventos`).
- [x] ~~Revisar las fechas de la Agenda con el programa del Consell~~, 29-11-2026. Sant Francesc (3 de diciembre) es correcto; añadidas 8 citas de Navidad 2026-27 con su fuente, que desaparecen solas cuando pasan.
- [ ] Horario de la cabalgata de Reyes (5 de enero): aún sin publicar en texto. El 04-12-2026 ya hay ficha oficial ([agendaformentera.cat, evento 4101](https://www.agendaformentera.cat/evento.php?id_evento=4101)), pero solo dice «consultad el cartel» y el cartel no se pudo leer desde aquí. La Agenda ya enlaza esa ficha. Añadir la hora cuando salga (o Quico puede mirar el cartel). Buscado otra vez el 04-12 por la tarde: en prensa solo salen los de años anteriores. El 14-12-2026 se leyó el cartel general de Navidad del Consell: para la cabalgata también dice «Consultau el cartell», así que tendrá cartel propio, aún sin publicar. Sí confirma la chocolatada del 5 de enero a las 18:30 en el Casal de Joves.
- [x] ~~Agenda contrastada con el listado oficial del Consell~~ (agendaformentera.cat), 01-12-2026. Horas de la Diada de Sant Francesc (3 dic.), Minimaratón corregida (sale de Sant Ferran, 16:30) y 8 citas nuevas: 2, 10, 13, 15-16, 18, 24 y 26 de diciembre. El programa de un año concreto sustituye a la fiesta fija ese día (`replaces`).
- [x] ~~Fin de Año (31 de diciembre, DJ Sr. Cardona): confirmarlo en la agenda oficial~~, 04-12-2026. Está en la ficha 4099 de agendaformentera.cat: a la 1:00 en el Mercat de Nadal. La Agenda ya cita esa ficha.
- [x] ~~Agenda revisada otra vez con el listado del Consell~~, 04-12-2026. Nuevas: exposición colectiva de Navidad (9 dic., 19:00), taller de decoración (10 y 11 dic., 18:30, Casal de Joves), cuentacuentos en Sant Ferran (11 dic., 17:30), Diverespai (27 dic.–4 ene., Mòdul esportiu) y el **mercado de segunda mano** (martes y sábados de 11:00 a 14:00, Jardí de ses Eres), que sale el primero de los mercados porque es el único de todo el año. Minimaratón: la ficha dice 16:15, pero su texto dice «salida a las 16:30»; se deja 16:30.
- [x] ~~La Agenda salía desordenada antes de cargar la página~~, 04-12-2026. Sin JavaScript (Google, asistentes de IA) y en móviles lentos, la sección Agenda enseñaba «Próxima fiesta · 30 de mayo» y citas ya pasadas hasta que se hidrataba. Ahora el servidor la ordena con el día de hoy en Madrid (se renueva cada hora). Test nuevo sin JavaScript.
- [x] ~~Lo mismo en el panel «Próximos eventos» de la portada~~, 04-12-2026 (2.ª sesión). Antes de hidratar enseñaba «Fiestas de Sant Ferran · 30 may · hoy». Ahora el servidor ordena el panel con el día de Madrid (el mismo que la Agenda, `lib/island/today.ts`), no dice «hoy / mañana / en N días» hasta tener la hora real y la cabecera ya sale con la fecha («Viernes, 4 de diciembre») en vez de vacía. Test nuevo sin JavaScript.
- [x] ~~Móvil: los nombres de «Próximos eventos» salían cortados («Exposición colectiva de Navi…»)~~, 04-12-2026 (2.ª sesión). Ahora ocupan hasta dos líneas. Test nuevo a 390 px.
- [x] ~~Agenda revisada con el listado y el cartel de Navidad del Consell~~, 14-12-2026. Nuevas: exposición itinerante de Blai Bonet (Biblioteca Marià Villangómez, de lunes a viernes hasta el 18) y película de Navidad (22 dic., 18:30, Casal de Joves). La ficha «Cinema» (4112, del 4 al 20 dic.) no da horarios ni películas: no se añade.
- [x] ~~El Mercat de Nadal no salía en la Agenda~~, 14-12-2026 (2.ª sesión). Abre cada tarde hasta el 10 de enero, pero solo existía como «Encendido» del 1-12, que ya había pasado. Ahora las citas de varios días llevan `until` (último día) y, una vez empezadas, salen en un bloque nuevo **«Estos días»** de la Agenda, en una línea del panel «Próximos eventos» y en el asistente. Añadido el Mercat de Nadal y Mininadal (fichas 4102 y 4104). Corregida la exposición colectiva: dura hasta el 15 de enero y cierra domingos y lunes por la mañana (antes decía «abre cada día»). Blai Bonet ahora va del 7 al 18 y el Diverespai, del 27-12 al 4-1. Tests nuevos (unitarios y E2E, también sin JavaScript).
- [x] ~~Revisar de nuevo la Agenda~~, 30-11-2026. El 4 de diciembre son los 300 años de la iglesia de Sant Francesc: conferencia a las 17:00, concierto a las 18:00 y misa a las 19:00 (antes solo salía el concierto). Fuente: Formentera Avui, 30-11.
- [ ] Comprobar en un móvil real: portada, asistente, mapa del viento y formularios.
- [x] ~~Textos legales: responsable con nombre y NIF (`LEGAL_OWNER`)~~, 14-12-2026, puesto en Vercel (Production y Preview).
- [x] Horarios reales de restaurantes (clave puesta en Vercel el 14-12-2026): crear clave de Google Places (API nueva) y ponerla como `GOOGLE_PLACES_API_KEY` en Vercel. Con ella sale «Abierto ahora · cierra a las…».
- [x] ~~Más sitios abiertos en invierno~~ (primera tanda), 30-11-2026. Añadidos 4 en Sant Francesc, comprobados con dos fuentes (horario de esta semana en Google Maps + lista de invierno de Formotor o PIME): Bon Temps, Es Racó d'es Pa, El Gioviale e Indiscret. Ahora son 6 de 14 los que abren todo el año.
- [x] ~~Sitios de invierno fuera de Sant Francesc~~ (segunda tanda), 01-12-2026: **Can Forn** (Sant Ferran) y **Es Cupinà** (Migjorn), con dos fuentes. Ahora son 8 de 16 los que abren todo el año.
- [x] ~~Cafè de Formentera 28 (Es Pujols)~~, 04-12-2026: Maps (lunes a sábado, 7:00–20:30) y su Instagram («Abierto todo el año», publicaciones del 1-12-2026). Ahora son 9 de 17 los que abren todo el año.
- [ ] Más sitios de invierno, **sin verificar** (abren esta semana según Google Maps, sin segunda fuente): Restaurante Es Caló (Maps 04-12: todos los días de 13:00 a 16:30; formentera.com, actualizada el 9-11-2026, dice «fechas de temporada y horario no publicados», así que sigue sin segunda fuente; buscado otra vez el 14-12 sin nada nuevo), Mama Carmen y Vanni (Sant Francesc), Pequeño (La Savina; Maps 04-12: todos los días de 12:00 a 24:00, pero su web, portamagat.com, no dice nada del invierno). Ojo: **Mama Carmen de Sant Ferran** sale «cerrado temporalmente» en Maps aunque su web dice «abiertos todo el año»: no añadir. Sin verificar y de listas antiguas: La Mota, Luzz de Luna, Sa Garrafa, Trastienda, Es Mares, Bar Verdera. Pendiente de que Quico diga cuáles quiere en la guía.
- [ ] Publicar en Instagram la serie nueva (`content/instagram/lanzamiento/`), después de desplegar la web nueva.
- [ ] Desplegar en Vercel y probar en producción (noticias, tiempo, formularios).

- [x] ~~Scroll horizontal en el móvil con nombres de evento largos~~ (panel «Próximos eventos»), 29-11-2026. El test de «sin scroll horizontal» ahora mide después de cargar, que es cuando aparecía.

## Muy recomendable
- [ ] Probar en el móvil real que un evento marcado `aprobado` sale en la Agenda, en el panel «Próximos eventos» y en el asistente («¿qué hay esta semana?»), después de aplicar la migración y desplegar.
- [x] ~~Móvil: «Dónde comer» en invierno eran 16 tarjetas seguidas~~, 01-12-2026. De noviembre a abril, los cerrados por temporada se pliegan tras el botón «Ver también N sitios de temporada»; al buscar o elegir zona salen todos. En un iPhone 13 la sección pasa de unos 5.950 px a 3.520 px. Si Quico prefiere verlos todos siempre, es quitar el botón en `components/island/Places.tsx`.
- [ ] Móvil: la sección «Planes y rincones» son más de 14 tarjetas grandes seguidas (mucho scroll, unos 6.200 px en un iPhone 13). Propuesta: carrusel horizontal o «Ver más» a partir de la 4.ª. Necesita el visto bueno de Quico.
- [ ] Fotos propias o cedidas por negocios para sustituir las de Wikimedia (sobre todo restaurantes).
- [x] ~~Más fuentes de noticias: buscar el feed actual del Consell~~, 29-11-2026. Comprobado otra vez el 14-12-2026: el feed responde bien (RSS), pero su última noticia es del 19-11. No hay otro feed del Consell más activo; las noticias del día llegan por Formentera Avui, La Voz de Ibiza y 4mentera. Añadido el de la Sala de premsa (`saladepremsa.consellformentera.com/feed/`), que publica poco. La agenda del Consell (agendaformentera.cat) no tiene RSS ni iCal.
- [ ] Dominio propio (formenterahub.com) y email de contacto.
- [ ] Pasar `/impeccable critique` y `/impeccable audit` sobre la portada nueva.
- [ ] El carrusel «Recomendado» de la portada pasa de 6 a 9 tarjetas al cargar el JavaScript: ver si conviene que salga igual desde el principio (como se hizo con la Agenda y el panel).
- [ ] Comprobar en el móvil real el bloque nuevo «Estos días» de la Agenda (Mercat de Nadal, exposiciones) y la línea «Estos días:» del panel «Próximos eventos».

## Después del lanzamiento
- [ ] Versiones en inglés, italiano y catalán.
- [ ] Asistente con IA para preguntas libres (necesita clave de API y tiene coste).
- [ ] Avisos de la comunidad: medusas, posidonia y parking en cada playa (necesita tabla en Supabase).
- [ ] Vivienda y segunda mano.
