import "server-only";
import { cacheLife } from "next/cache";
import { fromGooglePlace, type HoursMap, type PlaceHours } from "./opening";
import { PLACES } from "./places";

/**
 * Horarios reales desde Google Places (API nueva). Necesita GOOGLE_PLACES_API_KEY.
 * Se piden una vez al día (17 sitios ≈ 510 consultas al mes, dentro del cupo gratuito);
 * el «abierto ahora» se calcula en el navegador con esos horarios. Además del horario de siempre se pide el de esta
 * semana (`currentOpeningHours`), que trae los días de fiesta (cierra en Navidad, abre menos el 31…). Los dos campos
 * son del mismo nivel de precio (Text Search Enterprise), así que no cambia lo que cuesta.
 * Sin clave devuelve {} y la web ordena solo por temporada.
 */
export async function getPlaceHours(): Promise<HoursMap> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 86400, expire: 7 * 86400 });
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return {};
  const entries = await Promise.all(
    PLACES.map(async (p): Promise<[string, PlaceHours] | null> => {
      try {
        const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": key,
            "X-Goog-FieldMask": "places.businessStatus,places.regularOpeningHours.periods,places.currentOpeningHours.periods,places.currentOpeningHours.specialDays",
          },
          body: JSON.stringify({
            textQuery: p.query,
            pageSize: 1,
            locationBias: { circle: { center: { latitude: 38.7, longitude: 1.45 }, radius: 15000 } },
          }),
          signal: AbortSignal.timeout(8000),
        });
        if (!r.ok) return null;
        const place = (await r.json()).places?.[0];
        if (!place) return null;
        return [p.id, fromGooglePlace(place)];
      } catch {
        return null;
      }
    }),
  );
  return Object.fromEntries(entries.filter((e): e is [string, PlaceHours] => e !== null));
}
