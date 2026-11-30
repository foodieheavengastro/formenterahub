// Hora de la puesta de sol (algoritmo de la NOAA). Precisión de ±1 minuto, sin red.

export const FORMENTERA = { lat: 38.705, lon: 1.43 } as const;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** Devuelve el instante (UTC) de la puesta de sol del día civil UTC de `date`. */
export function sunsetUTC(date: Date, lat: number = FORMENTERA.lat, lon: number = FORMENTERA.lon): Date {
  return sunEvent(date, lat, lon, 1);
}

/** Devuelve el instante (UTC) de la salida del sol del día civil UTC de `date`. */
export function sunriseUTC(date: Date, lat: number = FORMENTERA.lat, lon: number = FORMENTERA.lon): Date {
  return sunEvent(date, lat, lon, -1);
}

export type DayPhase = "amanecer" | "dia" | "atardecer" | "noche";

/** Momento del día según el sol real de Formentera. Lo usa el fondo de la web. */
export function dayPhase(now: Date): DayPhase {
  const rise = sunriseUTC(now).getTime();
  const set = sunsetUTC(now).getTime();
  const t = now.getTime();
  const min = 60000;
  if (t < rise - 40 * min || t > set + 45 * min) return "noche";
  if (t < rise + 60 * min) return "amanecer";
  if (t > set - 100 * min) return "atardecer";
  return "dia";
}

/** Progreso del sol entre la salida (0) y la puesta (1). Fuera de ese rango, null. */
export function dayProgress(now: Date): number | null {
  const rise = sunriseUTC(now).getTime();
  const set = sunsetUTC(now).getTime();
  const p = (now.getTime() - rise) / (set - rise);
  return p < 0 || p > 1 ? null : p;
}

function sunEvent(date: Date, lat: number, lon: number, sign: 1 | -1): Date {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const d = date.getUTCDate();
  const dayStart = Date.UTC(y, m, d);
  const dayOfYear = Math.floor((dayStart - Date.UTC(y, 0, 1)) / 86400000) + 1;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1 + 0.5);
  const eqTime =
    229.18 *
    (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);
  const ha = deg(Math.acos(Math.cos(rad(90.833)) / (Math.cos(rad(lat)) * Math.cos(decl)) - Math.tan(rad(lat)) * Math.tan(decl)));
  const minutes = 720 - 4 * (lon - sign * ha) - eqTime;
  return new Date(dayStart + minutes * 60000);
}

/** Próxima puesta de sol a partir de `now` (la de hoy o, si ya pasó, la de mañana). */
export function nextSunset(now: Date): { at: Date; isToday: boolean } {
  const today = sunsetUTC(now);
  if (today.getTime() > now.getTime()) return { at: today, isToday: true };
  return { at: sunsetUTC(new Date(now.getTime() + 86400000)), isToday: false };
}

export function formatClock(date: Date): string {
  return date.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  if (h > 0) return `${h} h ${m} min`;
  if (m > 0) return `${m} min`;
  return "ahora";
}
