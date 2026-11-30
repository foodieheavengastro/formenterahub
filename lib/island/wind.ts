// Lógica de viento: qué playas quedan protegidas según de dónde sopla.
// Convención meteorológica: la dirección del viento es de DÓNDE VIENE (0 = norte, 90 = este).
// La orientación de una playa es hacia dónde mira el mar desde la arena.

export const DIRECTIONS = [
  { id: "N", name: "norte", deg: 0 },
  { id: "NE", name: "noreste", deg: 45 },
  { id: "E", name: "este", deg: 90 },
  { id: "SE", name: "sureste", deg: 135 },
  { id: "S", name: "sur", deg: 180 },
  { id: "SO", name: "suroeste", deg: 225 },
  { id: "O", name: "oeste", deg: 270 },
  { id: "NO", name: "noroeste", deg: 315 },
] as const;

export type DirectionId = (typeof DIRECTIONS)[number]["id"];

/** Por debajo de esta velocidad casi cualquier playa está bien. */
export const CALM_KMH = 12;

export type Exposure = "calma" | "protegida" | "regular" | "expuesta";

export const EXPOSURE_LABEL: Record<Exposure, string> = {
  calma: "Poco viento",
  protegida: "Protegida",
  regular: "Algo de viento",
  expuesta: "Le pega de frente",
};

export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Diferencia angular mínima entre dos rumbos (0–180). */
export function angleDiff(a: number, b: number): number {
  const d = Math.abs(normalizeDeg(a) - normalizeDeg(b));
  return d > 180 ? 360 - d : d;
}

export function directionFromDeg(deg: number) {
  return DIRECTIONS[Math.round(normalizeDeg(deg) / 45) % 8];
}

/**
 * Exposición de una playa. Si el viento llega desde el mar (mismo rumbo que la orientación)
 * le pega de frente; si llega desde tierra queda protegida. Con varias caras, vale la mejor.
 */
export function exposure(faces: readonly number[], windFromDeg: number, speedKmh: number): Exposure {
  if (speedKmh < CALM_KMH) return "calma";
  const best = Math.max(...faces.map((f) => angleDiff(f, windFromDeg)));
  if (best >= 112.5) return "protegida";
  if (best <= 67.5) return "expuesta";
  return "regular";
}

const SCORE: Record<Exposure, number> = { calma: 3, protegida: 3, regular: 2, expuesta: 1 };

/** Ordena de mejor a peor; en empate se respeta el orden original (las más conocidas primero). */
export function rankByWind<T extends { faces: readonly number[] }>(items: readonly T[], windFromDeg: number, speedKmh: number) {
  return items
    .map((item, i) => {
      const e = exposure(item.faces, windFromDeg, speedKmh);
      // A igual exposición, gana la que más de espaldas tiene el viento.
      const margin = Math.max(...item.faces.map((f) => angleDiff(f, windFromDeg)));
      return { item, exposure: e, score: SCORE[e] * 1000 + (speedKmh < CALM_KMH ? 0 : margin) - i * 0.001 };
    })
    .sort((a, b) => b.score - a.score);
}
