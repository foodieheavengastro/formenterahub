import { PHOTOS, type Photo } from "./photos";

// Agenda: fiestas tradicionales con fecha fija, mercados recurrentes y citas sueltas de este año.
// Las fiestas son de calendario tradicional; el programa de cada año lo publica el Consell de Formentera.
export type EventDate = { month: number; day: number; /** Solo para citas de un año concreto: después no vuelven a salir. */ year?: number };

export type IslandEvent = {
  id: string;
  name: string;
  kind: "fiesta" | "mercado" | "evento";
  place: string;
  /** Fecha fija (mes 1-12, día) o recurrente (texto). */
  date?: EventDate;
  /** Hora tal como la publica el organizador, p. ej. «18:00» o «16:30 y 18:30». */
  time?: string;
  recurring?: string;
  text: string;
  photo?: Photo;
  /** De dónde sale la fecha (citas sueltas). */
  source?: { name: string; url: string };
  /** Programa de este año de una fiesta fija (id de la fiesta): mientras no pasa, la fiesta genérica no sale. Debe caer el mismo día. */
  replaces?: string;
  /** Último día (incluido) de una cita de varios días, con año. Una vez empezada sale en «Estos días» (`ongoingEvents`) hasta ese día. */
  until?: EventDate;
  /** Actividades con día y hora dentro de una cita de varios días (talleres, sesiones…), en orden. La Agenda enseña la siguiente (`nextSession`). */
  sessions?: readonly EventSession[];
};

export type EventSession = { date: EventDate; time: string; name: string };

/** Programa oficial del Consell. Comprobado el 29-11-2026 con Formentera Avui (28-11) y La Voz de Ibiza (20-11), el 30-11-2026
 *  y el 01-12-2026 directamente con el listado de agendaformentera.cat (de ahí salen las horas de Sant Francesc y las citas del 2, 10, 13, 15, 16, 18, 24 y 26 de diciembre).
 *  El 04-12-2026, otra vez con el listado: citas del 9, 10, 11 y 27 de diciembre, el mercado de segunda mano y las fichas oficiales de Fin de Año y Reyes.
 *  El 14-12-2026, listado y cartel de Navidad: exposición de Blai Bonet y película del 22. La cabalgata sigue sin horario («consultad el cartel» también en el cartel general).
 *  El 14-12-2026 (2.ª sesión), con las fichas: fechas de fin del Mercat de Nadal (4102, 4104), la exposición colectiva (4077) y el Diverespai (4105).
 *  El 15-12-2026, leídos los carteles del Mercat (4102), el Mininadal (4104) y el Diverespai (4105): horarios de verdad y actividades de cada día. Cine del 18 y el 20 (4112).
 *  El 17-12-2026, listado y fichas 4094, 4099, 4101 y 4105: cancelado el concierto del Taller de Veus del 18. La cabalgata sigue sin horario.
 *  El 19-12-2026, listado (hasta la chocolatada del 5 de enero) y fichas 4101 y 4112: todo coincide; la cabalgata sigue sin horario y el cine no tiene cartelera después del 20.
 *  El 20-12-2026, listado (del 20-12 al 5-1) y ficha 4101: todo coincide; la cabalgata sigue sin horario y el cine sigue sin cartelera después del 20.
 *  El 21-12-2026, listado (del 21-12 al 5-1) y fichas 4099, 4101, 4105 y 4112: todo coincide; la cabalgata sigue sin horario y no hay cine nuevo.
 *  El 22-12-2026, listado (del 22-12 al 5-1) y fichas 4099 y 4101: todo coincide; la cabalgata sigue sin horario. Cine de enero
 *  (cuatro películas) leído en la web de entradas del Consell, entradesformentera.cat, que no sale en agendaformentera.cat.
 *  El 25-12-2026, listado (del 25-12 al 5-1), fichas 4099, 4101 y 4105 y entradesformentera.cat: todo coincide; la cabalgata sigue sin horario. */
export const CONSELL_AGENDA = { name: "Agenda Formentera (Consell)", url: "http://www.agendaformentera.cat/" };
const CONSELL_LISTADO = { name: "Agenda Formentera (Consell)", url: "https://www.agendaformentera.cat/listado-eventos.php?lang=es" };
const consellFicha = (id: number) => ({ name: "Agenda Formentera (Consell)", url: `https://www.agendaformentera.cat/evento.php?id_evento=${id}` });
const CINE_GENER_2027 = { name: "Cinema Formentera (Consell)", url: "https://entradesformentera.cat/cinema-formentera-gener-2027/" };
/** Una película del cine del Consell en enero de 2027: viernes y domingo del mismo fin de semana. */
function cinema(id: string, title: string, friday: number, fridayTime: string, sunday: number, sundayTime: string, text: string): IslandEvent[] {
  const day = (d: number) => ({ month: 1, day: d, year: 2027 });
  return [{
    id,
    name: `Cine: «${title}»`,
    kind: "evento",
    place: "Sala de Cultura (Cine), Sant Francesc",
    date: day(friday),
    until: day(sunday),
    time: `Viernes ${friday} a las ${fridayTime} · domingo ${sunday} a las ${sundayTime}`,
    text,
    source: CINE_GENER_2027,
    sessions: [
      { date: day(friday), time: fridayTime, name: "proyección" },
      { date: day(sunday), time: sundayTime, name: "proyección" },
    ],
  }];
}
const NADAL_2026 = {
  name: "Programa de Navidad 2026-27 del Consell",
  url: "https://formenteraavui.com/2026/11/28/las-fiestas-navidenas-comienzan-formentera-1-diciembre-encendido-del-alumbrado-la-inauguracion-del-mercat-nadal/",
};

export const EVENTS: readonly IslandEvent[] = [
  {
    // Comprobado el 04-12-2026 en el listado del Consell (agendaformentera.cat, ficha 3929). Va primero porque es el único que abre todo el año.
    id: "mercado-segunda-mano",
    name: "Mercado de segunda mano",
    kind: "mercado",
    place: "Jardí de ses Eres, Sant Francesc",
    recurring: "Martes y sábados de 11:00 a 14:00, también en invierno",
    text: "Puestos de segunda mano en el Jardí de ses Eres de Sant Francesc. Es el mercado que sigue abierto en invierno.",
    source: consellFicha(3929),
  },
  {
    id: "mercado-mola",
    name: "Fira Artesanal de La Mola",
    kind: "mercado",
    place: "El Pilar de la Mola",
    recurring: "Miércoles y domingos por la tarde, de mayo a octubre",
    text: "Artesanía, música en directo y puestos de la isla en la plaza de El Pilar.",
    photo: PHOTOS.molaMarket,
  },
  {
    id: "mercado-sant-francesc",
    name: "Mercado de Sant Francesc",
    kind: "mercado",
    place: "Sant Francesc",
    recurring: "En temporada, junto a la iglesia",
    text: "Puestos de artesanía y ropa en el centro del pueblo, al lado de la iglesia fortificada.",
    photo: PHOTOS.church,
  },
  { id: "sant-ferran", name: "Fiestas de Sant Ferran", kind: "fiesta", place: "Sant Ferran", date: { month: 5, day: 30 }, text: "Las fiestas del pueblo, con baile y actividades en la plaza." },
  {
    id: "carme",
    name: "Virgen del Carmen",
    kind: "fiesta",
    place: "La Savina",
    date: { month: 7, day: 16 },
    text: "La fiesta de los marineros: procesión con barcas engalanadas en el puerto de La Savina.",
  },
  {
    id: "sant-jaume",
    name: "Sant Jaume, fiesta de la isla",
    kind: "fiesta",
    place: "Sant Francesc",
    date: { month: 7, day: 25 },
    text: "El patrón de Formentera. Es el gran día de la isla, con música, baile payés y actos en Sant Francesc.",
  },
  { id: "pilar", name: "Fiestas de El Pilar de la Mola", kind: "fiesta", place: "El Pilar de la Mola", date: { month: 10, day: 12 }, text: "Las fiestas de La Mola, ya fuera de temporada y con ambiente de pueblo." },
  {
    id: "sant-francesc",
    name: "Sant Francesc Xavier",
    kind: "fiesta",
    place: "Sant Francesc",
    date: { month: 12, day: 3 },
    text: "Las fiestas de la capital de la isla, en pleno invierno: frit de polp por la mañana, procesión, ball pagès y conciertos por la noche.",
  },

  // Navidad 2026-27 y otras citas de diciembre (programa del Consell).
  {
    id: "concert-sant-francesc-2026",
    name: "Concierto de Sant Francesc",
    kind: "evento",
    place: "Iglesia de Sant Francesc",
    date: { month: 12, day: 2, year: 2026 },
    time: "17:30",
    text: "La banda municipal y el grupo instrumental de la Escuela de Música y Danza de Formentera abren las fiestas de Sant Francesc.",
    source: CONSELL_LISTADO,
  },
  {
    id: "sant-francesc-2026",
    replaces: "sant-francesc",
    name: "Diada de Sant Francesc",
    kind: "fiesta",
    place: "Sant Francesc",
    date: { month: 12, day: 3, year: 2026 },
    time: "10:00 frit de polp · 12:00 misa · 13:00 procesión · 20:30 conciertos",
    text: "Desayuno de frit de polp en el Jardí de ses Eres, misa con el Coro Polifónico, procesión y ball pagès con Es Pastorells y Es Xacoters en la plaza (13:30). Arròs de matances a las 14:30, barbacoa a las 19:00 y, por la noche, Aires Formenterencs y Projecte Mut.",
    source: CONSELL_LISTADO,
  },
  {
    id: "nadal-2026-encesa",
    name: "Encendido de Navidad y Mercat de Nadal",
    kind: "evento",
    place: "Plaza de la Constitució, Sant Francesc",
    date: { month: 12, day: 1, year: 2026 },
    time: "17:00 Mininadal · 18:00 luces · 18:30 mercado",
    text: "Arrancan las fiestas: se encienden las luces y abre el Mercat de Nadal, que sigue en la plaza hasta el 10 de enero.",
    source: NADAL_2026,
  },
  {
    // Comprobado el 30-11-2026: el concierto forma parte de los actos por los 300 años de la iglesia.
    id: "simfonica-2026",
    name: "300 años de la iglesia",
    kind: "evento",
    place: "Iglesia de Sant Francesc",
    date: { month: 12, day: 4, year: 2026 },
    time: "17:00 conferencia · 18:00 concierto · 19:00 misa",
    text: "Conferencia de Jaume Escandell sobre la historia del templo, concierto del cuarteto de cuerda de la Simfònica de les Illes Balears (Mozart y Turina, entrada libre hasta completar el aforo) y misa. El Consell entrega a la parroquia una placa de bronce conmemorativa.",
    source: { name: "Formentera Avui", url: "https://formenteraavui.com/2026/11/30/formentera-conmemora-los-300-anos-la-iglesia-sant-francesc-una-placa-bronce-inspirada-la-puerta-del-templo/" },
  },
  {
    // Corregido el 01-12-2026 con el listado del Consell: sale de Sant Ferran y la carrera empieza a las 16:30.
    id: "minimarato-2026",
    name: "47.ª Minimaratón Memorial John Tunks",
    kind: "evento",
    place: "Salida desde Sant Ferran",
    date: { month: 12, day: 12, year: 2026 },
    time: "16:30 salida · dorsales desde las 14:30",
    text: "La carrera popular de las fiestas: 12 km de atletismo y patinaje, y carreras infantiles. Inscripción en elitechip.net, gratis para menores de 16 años.",
    source: CONSELL_LISTADO,
  },
  {
    // Corregido el 14-12-2026 con la ficha: sigue hasta el 15 de enero y cierra domingos y lunes por la mañana.
    id: "nadal-2026-expo",
    name: "Exposición colectiva de Navidad",
    kind: "evento",
    place: "Sala d'Exposicions Ajuntament Vell, Sant Francesc",
    date: { month: 12, day: 9, year: 2026 },
    until: { month: 1, day: 15, year: 2027 },
    time: "19:00 inauguración",
    text: "Obras de artistas de la isla. Hasta el 15 de enero, de 11:00 a 14:00 y de 18:00 a 20:00; los domingos y los lunes por la mañana, cerrada.",
    source: consellFicha(4077),
  },
  {
    // Horario del cartel oficial (ficha 4102), leído el 15-12-2026.
    id: "nadal-2026-mercat",
    name: "Mercat de Nadal",
    kind: "evento",
    place: "Plaza de la Constitució, Sant Francesc",
    date: { month: 12, day: 2, year: 2026 },
    until: { month: 1, day: 10, year: 2027 },
    time: "Tiendas 10:30–13:30 y 17:00–20:00 · comida 12:30–15:30 y desde las 18:30",
    text: "Casetas de comercio: de 10:30 a 13:30 y de 17:00 a 20:00 (festivos, cerradas). Comida y bebida: de 12:30 a 15:30 y de 18:30 a 23:00; viernes, sábados y vísperas de festivo, hasta las 00:00.",
    source: consellFicha(4102),
  },
  {
    // Horario y actividades del cartel oficial (ficha 4104), leído el 15-12-2026. Solo las actividades desde ese día.
    id: "nadal-2026-mininadal",
    name: "Mininadal: juegos y talleres",
    kind: "evento",
    place: "Plaza de la Constitució, Sant Francesc",
    date: { month: 12, day: 2, year: 2026 },
    until: { month: 1, day: 4, year: 2027 },
    time: "17:00–20:00 · también 11:00–13:00 los fines de semana y desde el 22",
    text: "Caseta gratis para niños de 1 a 14 años. Abre de 17:00 a 20:00; los fines de semana, y cada día desde el 22 de diciembre, también de 11:00 a 13:00. Las vísperas de festivo, solo por la mañana; los festivos, cerrada.",
    source: consellFicha(4104),
    sessions: [
      { date: { month: 12, day: 15, year: 2026 }, time: "17:00", name: "pintacaras" },
      { date: { month: 12, day: 19, year: 2026 }, time: "17:00", name: "«Toc de màgia», carrera de sacos" },
      { date: { month: 12, day: 20, year: 2026 }, time: "17:00", name: "taller «Un tros de Nadal»" },
      { date: { month: 12, day: 21, year: 2026 }, time: "17:00", name: "tarjetas de Navidad y de Reyes" },
      { date: { month: 12, day: 22, year: 2026 }, time: "17:00", name: "«Dona-li color al Pare Noel», juego de frío y caliente" },
      { date: { month: 12, day: 29, year: 2026 }, time: "17:00", name: "«La caixa dels desitjos», balón prisionero y cuerda" },
      { date: { month: 1, day: 2, year: 2027 }, time: "11:00", name: "taller «Pintar en gran»" },
      { date: { month: 1, day: 3, year: 2027 }, time: "11:00", name: "taller «Quin dia és avui?»" },
      { date: { month: 1, day: 4, year: 2027 }, time: "11:00", name: "correo real y taller de elfos" },
    ],
  },
  {
    id: "nadal-2026-taller",
    name: "Taller de decoración de Navidad",
    kind: "evento",
    place: "Casal de Joves, Sant Francesc",
    date: { month: 12, day: 10, year: 2026 },
    time: "18:30 (también el 11)",
    text: "Taller para hacer adornos de Navidad, organizado por el Casal de Joves.",
    source: consellFicha(4082),
  },
  {
    id: "nadal-2026-contacontes",
    name: "Cuentacuentos «L'arbret màgic de Nadal»",
    kind: "evento",
    place: "Punt de Lectura de Sant Ferran",
    date: { month: 12, day: 11, year: 2026 },
    time: "17:30",
    text: "Cuentacuentos de Navidad con Laura Mandarina, para niños de 4 a 9 años.",
    source: consellFicha(4084),
  },
  {
    id: "nadal-2026-nadales",
    name: "Cantamos villancicos",
    kind: "evento",
    place: "Sala de Cultura (Cine), Sant Francesc",
    date: { month: 12, day: 10, year: 2026 },
    time: "17:30",
    text: "Los coles y el instituto de la isla cantan villancicos. Con chocolatada y coca dolça sin gluten ni lactosa.",
    source: CONSELL_LISTADO,
  },
  {
    id: "nadal-2026-concerts",
    name: "Conciertos en el Mercat de Nadal",
    kind: "evento",
    place: "Mercat de Nadal, Sant Francesc",
    date: { month: 12, day: 12, year: 2026 },
    time: "Desde las 20:00",
    text: "Gualicho, Guarrománticos (tributo a Extremoduro) y Sant'Alegria Groove.",
    source: NADAL_2026,
  },
  {
    id: "nadal-2026-cant",
    name: "Canto de Navidad",
    kind: "evento",
    place: "Club de Jubilats de Sant Francesc",
    date: { month: 12, day: 13, year: 2026 },
    time: "18:00",
    text: "Cantadores y cantadoras de la isla y, después, bailes de salón con DJ Karlos.",
    source: CONSELL_LISTADO,
  },
  {
    id: "nadal-2026-concerts-escola",
    name: "Conciertos de Navidad",
    kind: "evento",
    place: "Iglesia de Sant Francesc",
    date: { month: 12, day: 15, year: 2026 },
    time: "17:30 (también el 16)",
    text: "La Escuela de Música y Danza y el Conservatorio: el 15, iniciación, coral infantil y coro; el 16, grupo instrumental y coral polifónica.",
    source: CONSELL_LISTADO,
  },
  {
    id: "nadal-2026-papa-noel",
    name: "Visita de Papá Noel",
    kind: "evento",
    place: "Sala de Cultura (Cine), Sant Francesc",
    date: { month: 12, day: 17, year: 2026 },
    time: "16:30 y 18:30",
    text: "Con chocolatada y coca sin gluten ni lactosa. Hay que reservar entrada en entradesformentera.cat.",
    source: NADAL_2026,
  },
  {
    // Corregido el 17-12-2026: la ficha 4094 del Consell marca «CANCELADO» el concierto del Taller de Veus de las 20:00.
    id: "nadal-2026-betlem",
    name: "Belén viviente y concierto",
    kind: "evento",
    place: "Sant Francesc",
    date: { month: 12, day: 18, year: 2026 },
    time: "16:30 belén · 18:30 Ritme d'Illa",
    text: "Belén viviente del colegio Verge Miraculosa en la Sala de Cultura y la orquesta Ritme d'Illa en la plaza de la Constitució. El concierto del Taller de Veus (20:00, en la iglesia) está cancelado.",
    source: CONSELL_LISTADO,
  },
  {
    // Cartelera de la ficha 4112 en el listado del Consell, comprobada el 15-12-2026 (el 14 aún no daba película ni horas).
    id: "cine-2026-12-18",
    name: "Cine: «Wild Horse Nine»",
    kind: "evento",
    place: "Sala de Cultura (Cine), Sant Francesc",
    date: { month: 12, day: 18, year: 2026 },
    until: { month: 12, day: 20, year: 2026 },
    time: "Viernes 18 a las 21:00 · domingo 20 a las 20:00",
    text: "Thriller de Martin McDonagh con John Malkovich y Sam Rockwell, doblado al castellano. Dura 118 minutos; recomendada a partir de 16 años.",
    source: consellFicha(4112),
    sessions: [
      { date: { month: 12, day: 18, year: 2026 }, time: "21:00", name: "proyección" },
      { date: { month: 12, day: 20, year: 2026 }, time: "20:00", name: "proyección" },
    ],
  },
  // Cartelera de enero de 2027 del cine del Consell (Sala de Cultura), leída el 22-12-2026 en entradesformentera.cat:
  // fechas y horas en la portada de la web; idioma, duración y edad en el cartel. Entradas: 5 € los viernes y 5,50 € los domingos.
  ...cinema("cine-2027-01-08", "Juegos del hambre", 8, "21:00", 10, "20:00",
    "«Juegos del hambre: Amanecer en la cosecha», ciencia ficción de Francis Lawrence, doblada al castellano. Dura 158 minutos; recomendada a partir de 12 años."),
  ...cinema("cine-2027-01-15", "El mal padre", 15, "21:00", 17, "20:00",
    "Drama familiar de Roberto Bueso con Eduard Fernández, en castellano. Dura 120 minutos; recomendada a partir de 7 años."),
  ...cinema("cine-2027-01-22", "Club Kid", 22, "21:00", 24, "20:00",
    "Comedia dramática de Jordan Firstman, doblada al castellano. Dura 126 minutos; recomendada a partir de 16 años."),
  ...cinema("cine-2027-01-29", "Encanteri: Benvinguts a Hexe", 29, "18:00", 31, "18:00",
    "Película de animación («Hexed»), doblada al catalán. Dura 103 minutos; recomendada a partir de 6 años."),
  {
    // Comprobado el 14-12-2026 en la ficha 4115: del 7 al 20 de diciembre, solo de lunes a viernes (el último día abierto es el 18).
    id: "expo-blai-bonet-2026",
    name: "Exposición itinerante de Blai Bonet",
    kind: "evento",
    place: "Biblioteca Marià Villangómez, Sant Francesc",
    date: { month: 12, day: 7, year: 2026 },
    until: { month: 12, day: 18, year: 2026 },
    time: "Hasta el viernes 18 · de lunes a viernes, 9:00–14:00 y 16:00–20:00",
    text: "Exposición itinerante sobre el poeta mallorquín Blai Bonet. Se puede visitar cualquier día laborable hasta el 18 de diciembre.",
    source: consellFicha(4115),
  },
  {
    // Comprobado el 14-12-2026 en la ficha 4096 y en el cartel de Navidad del Consell.
    id: "nadal-2026-pelicula",
    name: "Película de Navidad",
    kind: "evento",
    place: "Casal de Joves, Sant Francesc",
    date: { month: 12, day: 22, year: 2026 },
    time: "18:30",
    text: "Sesión de cine de Navidad en el Casal de Joves.",
    source: consellFicha(4096),
  },
  {
    id: "nadal-2026-salsa",
    name: "Taller de salsa de Nadal",
    kind: "evento",
    place: "Centre Antoni Tur «Gabrielet»",
    date: { month: 12, day: 22, year: 2026 },
    time: "16:00",
    text: "El postre de Navidad de las Pitiusas, con la Associació Gastronòmica Es Forn. No hace falta inscribirse.",
    source: consellFicha(4095),
  },
  {
    id: "nadal-2026-maitines",
    name: "Misa de maitines y caramelles",
    kind: "evento",
    place: "Iglesia de Sant Francesc",
    date: { month: 12, day: 24, year: 2026 },
    time: "23:59",
    text: "La misa de Nochebuena con las caramelles, los cantos tradicionales de Navidad de la isla.",
    source: CONSELL_LISTADO,
  },
  {
    id: "nadal-2026-caramelles",
    name: "Caramelles en Sant Ferran y La Mola",
    kind: "evento",
    place: "Iglesias de Sant Ferran y El Pilar de la Mola",
    date: { month: 12, day: 26, year: 2026 },
    time: "11:00 Sant Ferran · 17:00 La Mola",
    text: "Misa con caramelles de Navidad en las otras dos parroquias de la isla.",
    source: CONSELL_LISTADO,
  },
  {
    id: "nadal-2026-diverespai",
    name: "Diverespai de Navidad",
    kind: "evento",
    // El cartel (ficha 4105, leído el 15-12-2026) concreta el sitio y el horario.
    place: "Pabellón del IES Marc Ferrer, Sant Francesc",
    date: { month: 12, day: 27, year: 2026 },
    until: { month: 1, day: 4, year: 2027 },
    time: "10:30–13:30 y 16:00–20:00",
    text: "Espacio de juegos para niños, de 10:30 a 13:30 y de 16:00 a 20:00. La primera hora de cada turno es tranquila, con menos ruido y luz. El 31 de diciembre abre solo por la mañana; el 1 de enero, cerrado.",
    source: consellFicha(4105),
  },
  {
    id: "nadal-2026-cap-any",
    name: "Fiesta de Fin de Año",
    kind: "evento",
    place: "Mercat de Nadal, Sant Francesc",
    date: { month: 12, day: 31, year: 2026 },
    until: { month: 1, day: 1, year: 2027 },
    time: "Desde la 1:00 (ya 1 de enero)",
    text: "Después de las campanadas, sesión del DJ Sr. Cardona en el Mercat de Nadal. Las casetas de comida y bebida abren hasta las 3:00.",
    // Desde el 04-12-2026 también está en la agenda oficial del Consell.
    source: consellFicha(4099),
  },
  {
    id: "reis-2027",
    name: "Cabalgata de Reyes",
    kind: "evento",
    place: "Toda la isla",
    date: { month: 1, day: 5, year: 2027 },
    time: "18:30 chocolatada en el Casal de Joves",
    text: "Los Reyes Magos recorren la isla. La ficha del Consell remite al cartel; el horario de la cabalgata aún no está publicado en texto.",
    source: consellFicha(4101),
  },
];

/** Días hasta la próxima vez que cae la fecha (0 = hoy). Si es de un año concreto y ya pasó, sale negativo. */
export function daysUntil(date: EventDate, now: Date) {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  if (date.year !== undefined) return Math.round((Date.UTC(date.year, date.month - 1, date.day) - today) / 86400000);
  let next = Date.UTC(now.getFullYear(), date.month - 1, date.day);
  if (next < today) next = Date.UTC(now.getFullYear() + 1, date.month - 1, date.day);
  return Math.round((next - today) / 86400000);
}

/** Citas con fecha que aún no han pasado, de la más cercana a la más lejana. Sin `now` (antes de hidratar) va por calendario.
 *  `extra`: eventos de la comunidad ya aprobados a mano (ver `community-events.ts`). */
export function upcomingEvents(now: Date | null, extra: readonly IslandEvent[] = []) {
  const list = [...EVENTS, ...extra]
    .filter((e) => e.date)
    .map((e) => ({ e, days: now ? daysUntil(e.date!, now) : null }))
    .filter(({ days }) => days === null || days >= 0);
  // Si el programa de este año de una fiesta aún no ha pasado, se enseña ese en vez de la fiesta genérica.
  const replaced = new Set(list.map(({ e }) => e.replaces).filter(Boolean));
  return list
    .filter(({ e }) => !replaced.has(e.id))
    .sort((a, b) => (a.days ?? 0) - (b.days ?? 0) || order(a.e.date!) - order(b.e.date!) || sameDayRank(a.e) - sameDayRank(b.e));
}

/** Orden dentro del mismo día: primero las citas de un solo día y después el primer día de las de varios días (`until`), que ya
 *  tienen su sitio en «Estos días»; dentro de cada grupo, por hora. */
function sameDayRank(e: IslandEvent) {
  return (e.until ? 24 * 60 + 1 : 0) + startMinutes(e);
}

/** Minutos desde medianoche de la primera hora del texto («16:30 belén · 18:30…» → 990). Sin hora (todo el día) = -1: va primero. */
function startMinutes(e: IslandEvent) {
  const m = /(\d{1,2})[:.](\d{2})/.exec(e.time ?? "");
  return m ? Number(m[1]) * 60 + Number(m[2]) : -1;
}

/** Citas de varios días ya empezadas que aún no han acabado («Estos días»), de la que acaba antes a la que acaba después.
 *  Sin `now` (antes de hidratar y sin día del servidor) no hay ninguna: no se sabe cuáles siguen. */
export function ongoingEvents(now: Date | null, extra: readonly IslandEvent[] = []) {
  if (!now) return [];
  return [...EVENTS, ...extra]
    .filter((e) => e.date && e.until && daysUntil(e.date, now) < 0 && daysUntil(e.until, now) >= 0)
    .sort((a, b) => order(a.until!) - order(b.until!));
}

/** La actividad de hoy o, si hoy no hay, la siguiente de una cita con `sessions`. Null si no queda ninguna o no se sabe el día. */
export function nextSession(e: IslandEvent, now: Date | null): (EventSession & { days: number }) | null {
  if (!now) return null;
  for (const s of e.sessions ?? []) {
    const days = daysUntil(s.date, now);
    if (days >= 0) return { ...s, days };
  }
  return null;
}

/** Día de hoy en Formentera (YYYY-MM-DD), aunque el servidor esté en UTC. */
export function madridDay(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** «2026-12-04» → fecha local a mediodía (lo que espera `daysUntil`). Null si no es una fecha. */
export function dayFromISO(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : null;
}

/** «2026-12-04» → «viernes, 4 de diciembre» (sin depender de la zona horaria del servidor). Vacío si no es una fecha. */
export function formatLongDay(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return "";
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12));
  return d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}

const order = (d: EventDate) => (d.year ?? 0) * 10000 + d.month * 100 + d.day;

export function formatDay(date: { month: number; day: number }) {
  return new Date(Date.UTC(2026, date.month - 1, date.day)).toLocaleDateString("es-ES", { day: "numeric", month: "long", timeZone: "UTC" });
}

/** Fila aprobada de `event_submissions` (Supabase), solo los campos que se publican. Nunca datos de contacto. */
export type ApprovedSubmission = {
  id: string;
  event_name: string;
  event_date: string; // YYYY-MM-DD
  start_time: string | null; // HH:MM:SS
  place: string;
  description: string;
  link: string;
};

/** Convierte un evento aprobado en una cita de la Agenda. Devuelve null si la fecha no es válida. */
export function fromSubmission(row: ApprovedSubmission): IslandEvent | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(row.event_date);
  if (!m) return null;
  const link = /^https?:\/\//i.test(row.link.trim()) ? row.link.trim() : "";
  return {
    id: `comunidad-${row.id}`,
    name: row.event_name,
    kind: "evento",
    place: row.place,
    date: { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) },
    time: row.start_time ? row.start_time.slice(0, 5) : undefined,
    text: row.description,
    source: link ? { name: "Organizador", url: link } : undefined,
  };
}

/**
 * Valida en el navegador lo que llega de `/api/eventos` (eventos de la comunidad ya aprobados).
 * Solo deja pasar los campos que se publican y enlaces http(s); si algo no cuadra, lo descarta.
 */
export function parseCommunityEvents(json: unknown): IslandEvent[] {
  if (!Array.isArray(json)) return [];
  const str = (v: unknown, max = 300) => (typeof v === "string" && v.trim() && v.length <= max ? v : undefined);
  const out: IslandEvent[] = [];
  for (const raw of json) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const id = str(r.id, 80);
    const name = str(r.name, 120);
    const place = str(r.place, 120);
    const text = str(r.text, 1000) ?? "";
    const d = r.date as Record<string, unknown> | undefined;
    if (!id?.startsWith("comunidad-") || !name || !place || !d || typeof d !== "object") continue;
    const { year, month, day } = d;
    if (![year, month, day].every(Number.isInteger) || (month as number) < 1 || (month as number) > 12 || (day as number) < 1 || (day as number) > 31) continue;
    const src = r.source as Record<string, unknown> | undefined;
    const url = src && typeof src === "object" ? str(src.url, 500) : undefined;
    out.push({
      id,
      name,
      kind: "evento",
      place,
      date: { year: year as number, month: month as number, day: day as number },
      time: str(r.time, 40),
      text,
      source: url && /^https?:\/\//i.test(url) ? { name: "Organizador", url } : undefined,
    });
  }
  return out;
}
