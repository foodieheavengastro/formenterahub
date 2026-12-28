// ¿Está abierto ahora? Horarios con el formato de Google Places (día 0 = domingo), en hora de Madrid.
import { isOffSeason, isWinterClosure, type Place } from "./places";

type GoogleDate = { year: number; month: number; day: number };
type Point = { day: number; hour: number; minute: number; date?: GoogleDate };
export type Period = { open: Point; close?: Point };
/** Un día de fiesta (Navidad, Año Nuevo…) con su horario de ese día; sin turnos = cerrado. Fecha en Madrid, AAAA-MM-DD. */
export type SpecialDay = { date: string; periods: Period[] };
export type PlaceHours = {
  periods: Period[];
  status?: "OPERATIONAL" | "CLOSED_TEMPORARILY" | "CLOSED_PERMANENTLY";
  special?: SpecialDay[];
};
export type HoursMap = Record<string, PlaceHours>;

/** Lo que devuelve Google Places (API nueva) de un sitio, solo los campos que pedimos. */
export type GooglePlace = {
  businessStatus?: string;
  regularOpeningHours?: { periods?: Period[] };
  currentOpeningHours?: { periods?: Period[]; specialDays?: { date: GoogleDate }[] };
};

const isoDate = (d: GoogleDate) => `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;

/**
 * Pasa la respuesta de Google al formato que guardamos. El horario de siempre va en `periods`; los días de fiesta
 * de la semana que viene (cierra en Navidad, abre menos el 31…), en `special`, con los turnos que empiezan ese día.
 */
export function fromGooglePlace(place: GooglePlace): PlaceHours {
  const hours: PlaceHours = { periods: place.regularOpeningHours?.periods ?? [], status: place.businessStatus as PlaceHours["status"] };
  const current = place.currentOpeningHours;
  if (current?.specialDays?.length) {
    hours.special = current.specialDays.map(({ date }) => {
      const iso = isoDate(date);
      return { date: iso, periods: (current.periods ?? []).filter((p) => p.open.date && isoDate(p.open.date) === iso) };
    });
  }
  return hours;
}

/** Día de Madrid (AAAA-MM-DD) de una fecha, y el de N días después. */
function madridISO(date: Date, plusDays = 0) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
  if (!plusDays) return today;
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + plusDays);
  return d.toISOString().slice(0, 10);
}

/**
 * Turnos de esta semana: los de siempre, salvo los días de fiesta que caen en los próximos siete días, que van con
 * su horario de ese día. Antes del mediodía la ventana empieza ayer, porque el turno de anoche puede seguir abierto.
 * Los días de fiesta anteriores no cuentan (los horarios se guardan un día o más).
 */
export function weekPeriods(hours: PlaceHours, date: Date): Period[] {
  if (!hours.special?.length) return hours.periods;
  const early = madridMinute(date) % 1440 < 12 * 60;
  const from = madridISO(date, early ? -1 : 0);
  const to = madridISO(date, early ? 5 : 6);
  const special = hours.special.filter((s) => s.date >= from && s.date <= to);
  if (!special.length) return hours.periods;
  const replaced = new Set(special.map((s) => new Date(`${s.date}T12:00:00Z`).getUTCDay()));
  return [...hours.periods.filter((p) => !replaced.has(p.open.day)), ...special.flatMap((s) => s.periods)];
}

export type OpenState = "open" | "unknown" | "closed";
export type OpenStatus = { state: OpenState; label: string };

const WEEK = 7 * 1440;
const DAYS = ["el domingo", "el lunes", "el martes", "el miércoles", "el jueves", "el viernes", "el sábado"];

/** Minuto de la semana en Madrid (0 = domingo 00:00). */
export function madridMinute(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return day * 1440 + Number(get("hour")) * 60 + Number(get("minute"));
}

const toMin = (p: Point) => p.day * 1440 + p.hour * 60 + p.minute;
const hhmm = (m: number) => `${String(Math.floor((m % 1440) / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Si está abierto, minuto en que cierra; si no, minuto en que abre (o null si no abre nunca). */
export function openInfo(periods: Period[], now: number): { open: boolean; at: number | null } {
  // Sin hora de cierre = abierto 24 h.
  if (periods.some((p) => !p.close)) return { open: true, at: null };
  for (const p of periods) {
    const o = toMin(p.open);
    let c = toMin(p.close!);
    if (c <= o) c += WEEK;
    for (const m of [now, now + WEEK]) if (m >= o && m < c) return { open: true, at: c % WEEK };
  }
  let best: number | null = null;
  for (const p of periods) {
    const wait = (toMin(p.open) - now + WEEK) % WEEK;
    if (best === null || wait < (best - now + WEEK) % WEEK) best = toMin(p.open);
  }
  return { open: false, at: best };
}

function when(at: number, now: number) {
  const today = Math.floor(now / 1440);
  const day = Math.floor(at / 1440);
  const diff = (day - today + 7) % 7;
  const prefix = diff === 0 && at >= now ? "hoy" : diff === 1 ? "mañana" : DAYS[day];
  return `${prefix} a las ${hhmm(at)}`;
}

/** Estado de un sitio ahora: con horario real si lo hay; si no, por temporada.
 *  En invierno no se usa el horario de Google de los sitios de temporada: suele ser el de verano (ver `isWinterClosure`). */
export function placeStatus(place: Place, date: Date, hours?: PlaceHours): OpenStatus {
  if (hours?.status === "CLOSED_PERMANENTLY") return { state: "closed", label: "Cerrado definitivamente" };
  if (hours?.status === "CLOSED_TEMPORARILY") return { state: "closed", label: "Cerrado temporalmente" };
  if (hours?.periods.length && place.seasonal && isWinterClosure(date)) return { state: "closed", label: "Suele cerrar en invierno · llama antes" };
  if (hours?.periods.length) {
    const now = madridMinute(date);
    const { open, at } = openInfo(weekPeriods(hours, date), now);
    if (open) return { state: "open", label: at === null ? "Abierto ahora" : `Abierto ahora · cierra a las ${hhmm(at)}` };
    return { state: "closed", label: at === null ? "Cerrado" : `Cerrado · abre ${when(at, now)}` };
  }
  if (place.seasonal && isOffSeason(date)) return { state: "closed", label: "Cerrado por temporada" };
  return { state: "unknown", label: place.seasonal ? "Abre en temporada · mira el horario" : "Abre todo el año · mira el horario" };
}

const RANK: Record<OpenState, number> = { open: 0, unknown: 1, closed: 2 };

/** Ordena poniendo primero los abiertos ahora, luego los que probablemente abren, y al final los cerrados. */
export function byOpenFirst<T extends Place>(places: readonly T[], date: Date | null, hours: HoursMap): T[] {
  if (!date) return [...places];
  return places
    .map((p, i) => ({ p, i, r: RANK[placeStatus(p, date, hours[p.id]).state] }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.p);
}

/**
 * En temporada baja separa los sitios de temporada para plegarlos en la lista. En abril, con horario real manda el horario;
 * de noviembre a marzo se pliegan siempre (ver `isWinterClosure`). Sin fecha (antes de hidratar) o en verano no separa nada.
 */
export function splitClosedForSeason<T extends Place>(places: readonly T[], date: Date | null, hours: HoursMap) {
  const shown: T[] = [];
  const closedForSeason: T[] = [];
  for (const p of places) {
    const folded = date !== null && p.seasonal && isOffSeason(date) && (isWinterClosure(date) || !hours[p.id]?.periods.length);
    (folded ? closedForSeason : shown).push(p);
  }
  return { shown, closedForSeason };
}
