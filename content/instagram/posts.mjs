// Publicaciones de lanzamiento. Se publican en orden (01 primero); en el perfil la última sale arriba.
const tags = "#formentera #formenteraisland #illesbalears #trabajoformentera #temporada2027";

export const posts = [
  {
    id: "01",
    name: "Qué es FormenteraHub",
    slides: [
      { type: "cover", theme: "dark", kicker: "Nace FormenteraHub", title: "Formentera,<br>todo en <em>un sitio.</em>", text: "Trabajo, vivienda, eventos y planes. Para quien vive aquí, para quien viene a trabajar y para quien la visita." },
      {
        type: "list", theme: "light", kicker: "Lo que vas a encontrar", title: "Una sola web<br>para la isla",
        items: [["Empleo", "Ofertas y candidatos filtrados"], ["Vivienda", "Alquileres y habitaciones"], ["Eventos", "Agenda de todo el año"], ["Mapa", "Restaurantes, spots y atardeceres"], ["Segunda mano y comunidad", "Lo que hoy está perdido en mil grupos"]],
      },
      { type: "cta", theme: "dark", title: "Abrimos<br><em>muy pronto.</em>", text: "Apúntate ya y serás de los primeros." },
    ],
    caption: `Formentera, todo en un sitio. 🌊

Trabajo, vivienda, eventos, planes, segunda mano… Hoy todo eso está repartido en decenas de grupos de Facebook, WhatsApp y Telegram. Lo vamos a juntar en una sola web, ordenada y útil. Todo el año, no solo en verano.

👉 Apúntate ya en el enlace de la bio.

${tags} #formenteralovers`,
  },
  {
    id: "02",
    name: "Busco trabajo",
    slides: [
      { type: "cover", theme: "sun", kicker: "Temporada 2027", title: "¿Buscas trabajo<br>en Formentera?", text: "Camarero/a, cocina, barra, recepción, limpieza, socorrista…" },
      {
        type: "steps", theme: "dark", kicker: "Así funciona", title: "Tres pasos",
        items: [["Deja tu perfil", "2 minutos: puestos, idiomas, disponibilidad y CV"], ["Te avisamos", "Cuando un negocio busca alguien como tú"], ["Entrevista directa", "Hablas con el negocio, sin intermediarios raros"]],
      },
      { type: "cta", theme: "light", title: "Apúntate<br><em>gratis.</em>", text: "Los negocios empiezan a contratar en febrero. Llega antes que nadie." },
    ],
    caption: `¿Quieres trabajar la temporada 2027 en Formentera? 🏝️

Deja tu perfil en 2 minutos (puestos, idiomas, cuándo puedes empezar y tu CV) y te avisamos cuando un restaurante, chiringuito, hotel o tienda busque a alguien como tú.

✅ Gratis para candidatos
✅ Dinos si necesitas alojamiento
✅ Los negocios empiezan a contratar en febrero

👉 Enlace en la bio → "Busco trabajo"

${tags} #trabajoenformentera #empleobaleares #temporadadeverano`,
  },
  {
    id: "03",
    name: "Busco personal",
    slides: [
      { type: "cover", theme: "light", kicker: "Para negocios", title: "¿Necesitas<br>personal para<br><em>la temporada?</em>" },
      {
        type: "list", theme: "dark", kicker: "Te enviamos candidatos filtrados", title: "Solo perfiles<br>que encajan",
        items: [["Puesto y experiencia", "Lo que necesitas, no 200 CVs"], ["Idiomas", "Castellano, inglés, italiano…"], ["Fechas", "Disponibles cuando tú abres"], ["Alojamiento", "Sabes de entrada si lo necesitan"]],
      },
      { type: "cta", theme: "sun", title: "Cuéntanos<br>qué buscas.", text: "Rellenas un formulario corto y nos ponemos en marcha." },
    ],
    caption: `¿Tienes un restaurante, chiringuito, hotel o tienda en Formentera y te toca buscar personal? 🙋

Cuéntanos qué puestos necesitas, cuántas personas y desde cuándo. Nosotros filtramos y te pasamos solo candidatos que encajan: experiencia, idiomas, fechas y si necesitan alojamiento.

Menos CVs, más aciertos.

👉 Enlace en la bio → "Busco personal"

${tags} #hosteleriaformentera #restaurantesformentera`,
  },
  {
    id: "04",
    name: "Checklist temporada",
    slides: [
      { type: "cover", theme: "dark", kicker: "Guarda este post", title: "Vienes a trabajar<br>la temporada:<br><em>checklist</em>" },
      {
        type: "list", theme: "light", kicker: "Antes de venir", title: "Llévalo resuelto",
        items: [["DNI, NIE o pasaporte", "En vigor durante toda la temporada"], ["Nº de la Seguridad Social", "Sin él no te pueden dar de alta"], ["Cuenta bancaria", "Para cobrar la nómina"], ["CV en castellano e inglés", "Corto, con foto y tu WhatsApp"], ["Alojamiento", "Búscalo cuanto antes: es lo más difícil"]],
      },
      { type: "cta", theme: "sun", title: "¿Te falta<br>el trabajo?", text: "Deja tu perfil y te avisamos cuando haya puestos para ti." },
    ],
    caption: `Checklist para venir a trabajar la temporada a Formentera 📋 (guárdalo)

✔️ DNI, NIE o pasaporte en vigor
✔️ Número de la Seguridad Social
✔️ Cuenta bancaria para cobrar
✔️ CV en castellano e inglés (corto y con tu WhatsApp)
✔️ Alojamiento: búscalo cuanto antes, es lo más complicado de la isla

¿Te falta el trabajo? Enlace en la bio → "Busco trabajo".

${tags} #temporeros #trabajarenlasislas`,
  },
  {
    id: "05",
    name: "Negocios: más clientes",
    slides: [
      { type: "cover", theme: "light", kicker: "Para negocios", title: "Que te encuentren<br><em>en el mapa</em><br>de la isla.", text: "Restaurantes, actividades, alquileres, tiendas y servicios." },
      { type: "cta", theme: "dark", title: "Apunta tu<br><em>negocio.</em>", text: "Ficha en el mapa, negocio destacado o publicidad en nuestras redes." },
    ],
    caption: `¿Tienes un negocio en Formentera? 📍

Estamos preparando el mapa de la isla: restaurantes, actividades, alquileres, tiendas, spots y atardeceres. Apúntate ya para aparecer desde el primer día, destacar tu negocio o anunciarte en nuestras redes.

👉 Enlace en la bio → "Tengo un negocio"

${tags} #negociosformentera #comerciolocal`,
  },
  {
    id: "06",
    name: "Pregunta a la comunidad",
    slides: [
      {
        type: "list", theme: "sun", kicker: "Te leemos", title: "¿Qué problema de<br>la isla arreglarías<br>primero?",
        items: [["Vivienda"], ["Trabajo"], ["Transporte"], ["Enterarse de lo que pasa"]],
      },
    ],
    caption: `Pregunta seria 👇

Si pudieras arreglar UNA cosa de vivir (o trabajar) en Formentera, ¿cuál sería?

🏠 Vivienda
💼 Trabajo
🚌 Transporte
📣 Enterarse de lo que pasa

Déjalo en comentarios: con lo que nos digáis decidimos qué construimos primero en FormenteraHub.

${tags} #vivirenformentera`,
  },
];
