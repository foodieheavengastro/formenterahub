import { cacheLife } from "next/cache";

export { describeWeather } from "./weather-labels";

export type Weather = {
  temperature: number;
  code: number;
  windSpeed: number;
  windGusts: number;
  windFrom: number;
  waveHeight: number | null;
  sunset: string | null;
  /** Cuándo se leyó (ISO). El navegador lo mira para no enseñar un viento viejo como «Ahora» (`freshness.ts`). */
  updatedAt: string;
};

const LAT = 38.7;
const LON = 1.45;

/** Tiempo actual desde Open-Meteo, cacheado 15 minutos en el servidor. */
export async function getWeather(): Promise<Weather | null> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
  try {
    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
      "&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m" +
      "&daily=sunset&timezone=Europe%2FMadrid&forecast_days=1";
    const marineUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=38.66&longitude=1.45&current=wave_height`;
    const [f, m] = await Promise.all([
      fetch(forecastUrl, { signal: AbortSignal.timeout(5000) }),
      fetch(marineUrl, { signal: AbortSignal.timeout(5000) }).catch(() => null),
    ]);
    if (!f.ok) return null;
    const fj = await f.json();
    const mj = m && m.ok ? await m.json() : null;
    return {
      temperature: fj.current.temperature_2m,
      code: fj.current.weather_code,
      windSpeed: fj.current.wind_speed_10m,
      windGusts: fj.current.wind_gusts_10m,
      windFrom: fj.current.wind_direction_10m,
      waveHeight: mj?.current?.wave_height ?? null,
      sunset: fj.daily?.sunset?.[0] ?? null,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
