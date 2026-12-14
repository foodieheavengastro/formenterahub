Tarea automática diaria: preparar el contenido de Instagram de FormenteraHub. Nadie está mirando: no hagas preguntas, decide lo razonable y déjalo por escrito.

Fecha de hoy: usa `date +%F` (hora de Madrid). Llamaremos HOY a esa fecha. El contenido se sube HOY a las 19:30 y las historias duran 24 h: se ven esta tarde y mañana.

1. Lee `lib/island/events.ts` (agenda), `docs/pulido-hasta-lanzamiento.md` y el `dia.mjs` de los últimos 3 días en `content/diario/` para no repetir temas.
2. Con `firecrawl`, mira agendaformentera.cat, la sala de prensa del Consell y Formentera Avui por si hay algo nuevo para esta tarde, mañana o los próximos días. Solo datos con fuente; si algo no está verificado, no lo pongas.
3. Crea `content/diario/HOY/dia.mjs` (mismo formato que `content/diario/2026-12-04/dia.mjs`) con:
   - `stories`: 3 historias. La 1.ª es «Esta noche y mañana en Formentera». Las otras 2 van rotando: próximos días, «Busco trabajo» (temporada 2027), «Busco personal» (negocios), una playa o rincón, un sitio abierto en invierno o una encuesta (en ese caso, pon el texto de la encuesta en `pollText`).
   - `reel`: 4 o 5 fotogramas sobre un tema que enganche (agenda de la semana, rincones, trabajo, checklist…).
   - `reelCaption` y, si toca publicación de feed, `postCaption` y `postImages` (rutas a PNG de `content/instagram/lanzamiento/`).
   - Publicaciones de feed: mientras queden, publica la siguiente de la serie de lanzamiento (`content/instagram/lanzamiento/textos.md`), una cada 2 días. Apunta en `content/diario/publicado.md` cuál toca.
   - Fotos: solo las claves de `PH` en `content/instagram/posts.mjs`. Si usas una foto en el reel, pon su crédito en el texto.
   - Textos en español, cercanos, sin exagerar, con 4-6 hashtags. Estilo: Syne + DM Sans (ya lo hace el script).
4. Ejecuta `node content/diario/render-day.mjs HOY`. Mira cada PNG y un fotograma del reel: no debe haber texto cortado ni notas internas.
5. Escribe `content/diario/HOY/LEEME.md`: qué subir y en qué orden, con los textos listos para copiar.
6. Mira en Gmail (asunto «FormenteraHub») si hay registros nuevos desde ayer y apúntalos al principio de ese LEEME.md.

No hagas commits, no despliegues y no toques datos de Supabase.
