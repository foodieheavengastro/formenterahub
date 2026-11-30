// Publicaciones de lanzamiento (estética nueva de la web). Se publican en orden: 01 primero.
// Fotos de Wikimedia Commons: el pie de cada publicación lleva su crédito (lo exige la licencia).
const tags = "#formentera #formenteraisland #illesbalears #formenteralovers";

/** Fotos en public/img: [archivo, autor, licencia]. */
export const PH = {
  island: ["photo-f124923756-2400.webp", "Werner Wilmes", "CC BY 2.0"],
  illetesBoats: ["photo-f19949987-960.webp", "Kelly.ibiza", "CC BY-SA 3.0"],
  barbariaSunset: ["photo-f104761038.webp", "Beni Marull", "CC BY-SA 4.0"],
  molaMarket: ["photo-f3111175-960.webp", "Samu from Alpedrete", "CC BY 2.0"],
  port: ["photo-f147948375.webp", "Ana Ulin", "CC BY-SA 2.0"],
  church: ["photo-f91063914.webp", "Joanbanjo", "CC BY-SA 4.0"],
  espalmadorDunes: ["photo-f104758458-960.webp", "Beni Marull", "CC BY-SA 4.0"],
  boardwalk: ["photo-f82647903.webp", "Diego Astrada", "CC BY-SA 3.0"],
};

const credit = (...keys) => "📷 " + keys.map((k) => `${PH[k][1]} (${PH[k][2]})`).join(", ") + ", vía Wikimedia Commons.";

export const posts = [
  {
    id: "01",
    name: "Presentación: Formentera, al día",
    slides: [
      { type: "photo", photo: "island", kicker: "Nace FormenteraHub", title: "Formentera,<br><em>al día.</em>", text: "La guía útil de la isla, todo el año." },
      {
        type: "list", theme: "mist", kicker: "Qué vas a encontrar", title: "Todo lo útil,<br>en <em>una web</em>",
        items: [
          ["La playa de hoy", "Ordenadas según el viento de ahora"],
          ["Noticias y agenda", "Fiestas, mercados y novedades de la isla"],
          ["Planes y rincones", "Miradores, rutas, calas y atardeceres"],
          ["Dónde comer", "Con su ficha de Google Maps y cómo llegar"],
          ["Trabajo de temporada", "Para quien busca y para quien contrata"],
        ],
      },
      { type: "cta", theme: "ink", title: "Échale<br>un <em>vistazo.</em>", text: "Gratis y sin registrarte. Guárdala en el móvil." },
    ],
    caption: `Formentera, al día. 🌊

Hemos juntado en una sola web lo que necesitas en la isla:
🏖️ La playa de hoy, ordenada según el viento
📰 Noticias, fiestas y mercados
🧭 Planes, miradores y atardeceres
🍽️ Dónde comer, con su ficha de Google Maps
💼 Trabajo de temporada

Gratis y todo el año, no solo en verano.

👉 Enlace en la bio

${credit("island")}

${tags}`,
  },
  {
    id: "02",
    name: "La playa según el viento",
    slides: [
      { type: "photo", photo: "illetesBoats", kicker: "Antes de coger la moto", title: "¿Qué playa<br><em>toca hoy?</em>", text: "Depende del viento. Nosotros lo miramos por ti." },
      {
        type: "list", theme: "ink", numbered: true, kicker: "Así funciona", title: "La playa buena,<br><em>en 3 segundos</em>",
        items: [
          ["Miramos el viento de ahora", "Velocidad y dirección, actualizadas"],
          ["Ordenamos las playas", "De la más resguardada a la más expuesta"],
          ["Te decimos cuál está en calma", "Y cómo llegar desde donde estés"],
        ],
      },
      { type: "cta", theme: "clay", title: "Mírala<br><em>antes de salir.</em>", text: "«La playa de hoy», en portada." },
    ],
    caption: `¿Qué playa toca hoy? 🌬️

En Formentera el viento lo cambia todo: una misma playa puede estar como un plato o llena de olas y posidonia.

En FormenteraHub miramos el viento de ahora y te ordenamos las playas de la más resguardada a la más expuesta. Sin adivinar.

👉 Enlace en la bio → «La playa de hoy»

${credit("illetesBoats")}

${tags} #playasformentera #illetes`,
  },
  {
    id: "03",
    name: "Noticias y agenda",
    slides: [
      { type: "photo", photo: "molaMarket", kicker: "Lo que pasa en la isla", title: "Noticias<br>y <em>agenda.</em>", text: "Fiestas, mercados y novedades, en un sitio." },
      {
        type: "list", theme: "mist", kicker: "Se actualiza sola", title: "Cada hora,<br><em>lo último</em>",
        items: [
          ["Titulares de los medios locales", "Con enlace a cada noticia original"],
          ["Fiestas y mercados", "Con fechas y cuenta atrás"],
          ["Eventos y novedades", "Separados para encontrarlos rápido"],
        ],
      },
      { type: "cta", theme: "ink", title: "Que no se te<br><em>escape nada.</em>", text: "¿Tienes un evento? Mándanoslo y lo publicamos." },
    ],
    caption: `Lo que pasa en Formentera, en un solo sitio. 📰

En FormenteraHub juntamos los titulares de los medios locales, las fiestas y los mercados de la isla. Se actualiza sola cada hora, y cada noticia enlaza a su medio.

¿Organizas algo en la isla? Escríbenos y lo añadimos a la agenda.

👉 Enlace en la bio

${credit("molaMarket")}

${tags} #agendaformentera #mercadillo`,
  },
  {
    id: "04",
    name: "Busco trabajo",
    slides: [
      { type: "photo", photo: "port", kicker: "Temporada 2027", title: "¿Buscas trabajo<br><em>en la isla?</em>", text: "Camarero/a, cocina, barra, recepción, limpieza…" },
      {
        type: "list", theme: "ink", numbered: true, kicker: "Así funciona", title: "Tres pasos",
        items: [
          ["Deja tu perfil", "2 minutos: puestos, idiomas, fechas y CV"],
          ["Te avisamos", "Cuando un negocio busca alguien como tú"],
          ["Hablas con el negocio", "Directamente, sin intermediarios"],
        ],
      },
      { type: "cta", theme: "clay", title: "Apúntate<br><em>gratis.</em>", text: "Muchos negocios empiezan a contratar en febrero." },
    ],
    caption: `¿Quieres trabajar la temporada 2027 en Formentera? 🏝️

Deja tu perfil en 2 minutos (puestos, idiomas, cuándo puedes empezar y tu CV) y te avisamos cuando un restaurante, chiringuito, hotel o tienda busque a alguien como tú.

✅ Gratis para candidatos
✅ Dinos si necesitas alojamiento
✅ Muchos negocios empiezan a contratar en febrero

👉 Enlace en la bio → «Busco trabajo»

${credit("port")}

${tags} #trabajoformentera #temporada2027 #trabajoenformentera #empleobaleares`,
  },
  {
    id: "05",
    name: "Checklist temporada",
    slides: [
      { type: "photo", photo: "boardwalk", kicker: "Guarda este post", title: "Vienes a<br>trabajar:<br><em>checklist.</em>" },
      {
        type: "list", theme: "mist", kicker: "Antes de venir", title: "Llévalo <em>resuelto</em>",
        items: [
          ["DNI, NIE o pasaporte", "En vigor toda la temporada"],
          ["Nº de la Seguridad Social", "Sin él no te pueden dar de alta"],
          ["Cuenta bancaria", "Para cobrar la nómina"],
          ["CV en castellano e inglés", "Corto y con tu WhatsApp"],
          ["Alojamiento", "Búscalo cuanto antes: es lo más difícil"],
        ],
      },
      { type: "cta", theme: "ink", title: "¿Te falta<br><em>el trabajo?</em>", text: "Deja tu perfil y te avisamos cuando haya puestos." },
    ],
    caption: `Checklist para venir a trabajar la temporada a Formentera 📋 (guárdalo)

✔️ DNI, NIE o pasaporte en vigor
✔️ Número de la Seguridad Social
✔️ Cuenta bancaria para cobrar
✔️ CV en castellano e inglés (corto y con tu WhatsApp)
✔️ Alojamiento: búscalo cuanto antes, es lo más complicado de la isla

¿Te falta el trabajo? Enlace en la bio → «Busco trabajo».

${credit("boardwalk")}

${tags} #trabajoformentera #temporada2027 #temporeros`,
  },
  {
    id: "06",
    name: "Busco personal",
    slides: [
      { type: "photo", photo: "church", kicker: "Para negocios", title: "¿Necesitas<br>personal<br><em>para 2027?</em>" },
      {
        type: "list", theme: "ink", kicker: "Candidatos filtrados", title: "Solo perfiles<br><em>que encajan</em>",
        items: [
          ["Puesto y experiencia", "Lo que necesitas, no 200 CVs"],
          ["Idiomas", "Castellano, inglés, italiano…"],
          ["Fechas", "Disponibles cuando tú abres"],
          ["Alojamiento", "Sabes de entrada si lo necesitan"],
        ],
      },
      { type: "cta", theme: "clay", title: "Cuéntanos<br><em>qué buscas.</em>", text: "Un formulario corto y nos ponemos en marcha." },
    ],
    caption: `¿Tienes un restaurante, chiringuito, hotel o tienda en Formentera y te toca buscar personal? 🙋

Cuéntanos qué puestos necesitas, cuántas personas y desde cuándo. Te pasamos solo candidatos que encajan: experiencia, idiomas, fechas y si necesitan alojamiento.

Menos CVs, más aciertos.

👉 Enlace en la bio → «Busco personal»

${credit("church")}

${tags} #trabajoformentera #hosteleriaformentera #temporada2027`,
  },
  {
    id: "07",
    name: "Negocios",
    slides: [
      { type: "photo", photo: "barbariaSunset", kicker: "Para negocios", title: "Que te<br><em>encuentren.</em>", text: "Restaurantes, actividades, alquileres y tiendas." },
      { type: "cta", theme: "ink", title: "Apunta tu<br><em>negocio.</em>", text: "Tu ficha en la guía, tus eventos en la agenda y anuncios en nuestras redes." },
    ],
    caption: `¿Tienes un negocio en Formentera? 📍

Apúntate en FormenteraHub para aparecer en la guía de la isla, publicar tus eventos en la agenda o anunciarte en nuestras redes.

👉 Enlace en la bio → «Tengo un negocio»

${credit("barbariaSunset")}

${tags} #negociosformentera #comerciolocal`,
  },
  {
    id: "08",
    name: "Pregunta a la comunidad",
    slides: [
      {
        type: "list", theme: "mist", kicker: "Te leemos", title: "¿Qué añadimos<br><em>primero?</em>",
        items: [["Vivienda y habitaciones"], ["Segunda mano"], ["Avisos de playa: medusas, posidonia"], ["Horarios de ferris y buses"]],
      },
    ],
    caption: `Pregunta seria 👇

¿Qué añadimos primero a FormenteraHub?

🏠 Vivienda y habitaciones
♻️ Segunda mano
🪼 Avisos de playa: medusas, posidonia, parking
⛴️ Horarios de ferris y buses

Déjalo en comentarios: lo que más votéis, lo hacemos primero.

${tags} #vivirenformentera`,
  },
];
