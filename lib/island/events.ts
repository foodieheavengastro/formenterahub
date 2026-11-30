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
};

/** Programa oficial del Consell. Comprobado el 29-11-2026 con Formentera Avui (28-11) y La Voz de Ibiza (20-11). */
export const CONSELL_AGENDA = { name: "Agenda Formentera (Consell)", url: "http://www.agendaformentera.cat/" };
const NADAL_2026 = {
  name: "Programa de Navidad 2026-27 del Consell",
  url: "https://formenteraavui.com/2026/11/28/las-fiestas-navidenas-comienzan-formentera-1-diciembre-encendido-del-alumbrado-la-inauguracion-del-mercat-nadal/",
};

export const EVENTS: readonly IslandEvent[] = [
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
    id: "simfonica-2026",
    name: "Cuarteto de la Simfònica de les Illes Balears",
    kind: "evento",
    place: "Iglesia de Sant Francesc",
    date: { month: 12, day: 4, year: 2026 },
    time: "18:00",
    text: "Concierto de cuerda con Mozart y Turina. Entrada libre hasta completar el aforo.",
    source: { name: "Formentera Avui", url: "https://formenteraavui.com/2026/11/29/cuarteto-cuerda-la-sinfonica-balear-ofrecera-concierto-formentera/" },
  },
  {
    id: "minimarato-2026",
    name: "47.ª Minimaratón Memorial John Tunks",
    kind: "evento",
    place: "Plaza de la Constitució, Sant Francesc",
    date: { month: 12, day: 12, year: 2026 },
    time: "16:15",
    text: "La carrera popular de las fiestas de Sant Francesc.",
    source: { name: "Formentera Avui", url: "https://formenteraavui.com/2026/11/19/aires-formenterencs-projecte-mut-animaran-las-fiestas-sant-francesc-xavier/" },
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
    id: "nadal-2026-salsa",
    name: "Taller de salsa de Nadal",
    kind: "evento",
    place: "Centre Antoni Tur «Gabrielet»",
    date: { month: 12, day: 22, year: 2026 },
    time: "16:00",
    text: "El postre de Navidad de las Pitiusas, con la Associació Gastronòmica Es Forn.",
    source: NADAL_2026,
  },
  {
    id: "nadal-2026-cap-any",
    name: "Fiesta de Fin de Año",
    kind: "evento",
    place: "Mercat de Nadal, Sant Francesc",
    date: { month: 12, day: 31, year: 2026 },
    time: "Desde la 1:00 (ya 1 de enero)",
    text: "Después de las campanadas, sesión del DJ Sr. Cardona en la plaza.",
    source: NADAL_2026,
  },
  {
    id: "reis-2027",
    name: "Cabalgata de Reyes",
    kind: "evento",
    place: "Toda la isla",
    date: { month: 1, day: 5, year: 2027 },
    time: "18:30 chocolatada en el Casal de Joves",
    text: "Los Reyes Magos recorren la isla. El horario de la cabalgata aún no está publicado.",
    source: NADAL_2026,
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
  return [...EVENTS, ...extra]
    .filter((e) => e.date)
    .map((e) => ({ e, days: now ? daysUntil(e.date!, now) : null }))
    .filter(({ days }) => days === null || days >= 0)
    .sort((a, b) => (a.days ?? 0) - (b.days ?? 0) || order(a.e.date!) - order(b.e.date!));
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
