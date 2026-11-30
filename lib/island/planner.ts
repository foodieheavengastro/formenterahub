import { ACTIVITIES, type Activity } from "./activities";
import { BEACHES, SUNSET_SPOTS, type Beach } from "./beaches";
import { PLACES, isOffSeason, type Place } from "./places";
import { CALM_KMH, rankByWind, type Exposure } from "./wind";

// Dónde comer cerca de cada zona de playa (zonas de lib/island/places.ts).
const NEAR: Record<string, string[]> = {
  Norte: ["Illetes", "La Savina", "Sant Francesc"],
  "Es Pujols": ["Es Pujols", "Sant Ferran", "Illetes"],
  "Cala Saona": ["Barbaria", "Sant Francesc", "La Savina"],
  Migjorn: ["Migjorn", "Sant Ferran"],
  "Es Caló": ["Es Caló", "La Mola", "Migjorn"],
  "Sant Ferran": ["Sant Ferran", "Es Pujols"],
};

// Zona de playa -> zona de los planes de la tarde.
const ACTIVITY_AREA: Record<string, string[]> = {
  Norte: ["Norte"],
  "Es Pujols": ["Es Pujols", "Norte"],
  "Cala Saona": ["Barbaria"],
  Migjorn: ["Migjorn", "La Mola"],
  "Es Caló": ["Es Caló", "La Mola"],
  "Sant Ferran": ["Es Pujols", "Norte"],
};

export type DayPlan = {
  beach: Beach;
  exposure: Exposure;
  calm: boolean;
  lunch: Place | null;
  afternoon: Activity | null;
  sunset: { name: string; query: string };
  dinner: Place | null;
  offSeason: boolean;
};

function pickPlace(areas: string[], kinds: Place["category"][], offSeason: boolean, exclude?: string): Place | null {
  const ok = (p: Place) => kinds.includes(p.category) && p.id !== exclude && (!offSeason || !p.seasonal);
  for (const a of areas) {
    const hit = PLACES.find((p) => p.area === a && ok(p));
    if (hit) return hit;
  }
  return PLACES.find(ok) ?? null;
}

/** Un día completo con el viento de ahora: playa, comida cerca, plan de tarde, atardecer y cena. */
export function planDay(windFrom: number, speed: number, now: Date): DayPlan {
  const [best] = rankByWind(BEACHES, windFrom, speed);
  const beach = best.item;
  const offSeason = isOffSeason(now);
  const near = NEAR[beach.area] ?? [];
  const lunch = pickPlace(near, ["chiringuito", "comer"], offSeason);
  const actAreas = ACTIVITY_AREA[beach.area] ?? [];
  const afternoon = ACTIVITIES.find((a) => actAreas.includes(a.area) && a.type !== "excursion") ?? ACTIVITIES.find((a) => a.type === "mirador") ?? null;
  const sunset = beach.sunset ? { name: beach.name, query: `${beach.name}, Formentera` } : SUNSET_SPOTS[0];
  const dinner = pickPlace(["Sant Francesc", "Sant Ferran", "Es Caló", "La Savina"], ["comer", "noche", "cafe"], offSeason, lunch?.id);
  return { beach, exposure: best.exposure, calm: speed < CALM_KMH, lunch, afternoon, sunset, dinner, offSeason };
}

export type Intent = "plan" | "playa" | "comer" | "salud" | "atardecer" | "agenda" | "planes" | "ferry" | "taxi" | "trabajo" | "negocio";

const KEYWORDS: [Intent, RegExp][] = [
  ["plan", /plan[eé]a|planific|plan del d|qu[eé] hago|d[ií]a completo|itinerario/],
  ["salud", /farmac|m[eé]dic|hospital|urgenc|emergenc|112|me duele|herid|salud/],
  ["taxi", /taxi|moverme|transporte/],
  ["ferry", /ferr|barco a ibiza|ibiza|horario.*barco|la savina/],
  ["atardecer", /atardec|puesta de sol|sunset|anochec/],
  ["agenda", /evento|fiesta|agenda|concierto|mercad|esta semana|qu[eé] hay/],
  ["trabajo", /trabaj|empleo|curr|temporada|cv|curr[ií]culum/],
  ["negocio", /negocio|anunci|publicidad|personal|contratar|empleados|camarer/],
  ["comer", /comer|restaur|cenar|almorz|desayun|arroz|paella|pescado|chiringuito|caf[eé]|copa|bar\b/],
  ["planes", /excursi|ruta|bici|snorkel|faro|mirador|rinc[oó]n|secret|visitar|qu[eé] ver|actividad/],
  ["playa", /playa|cala|ba[nñ]ar|viento|arena|mar\b/],
];

/** Traduce una pregunta libre a una intención. Devuelve null si no la entiende. */
export function detectIntent(text: string): Intent | null {
  const t = text.toLowerCase();
  for (const [intent, re] of KEYWORDS) if (re.test(t)) return intent;
  return null;
}
