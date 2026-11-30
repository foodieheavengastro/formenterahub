import "server-only";
import { cacheLife } from "next/cache";
import { isFakeBackend } from "../env";
import { getSupabase } from "../supabase";
import { fromSubmission, type ApprovedSubmission, type IslandEvent } from "./events";

/** Solo lo que se publica: nunca el teléfono, el email ni el nombre de contacto. */
const PUBLIC_COLUMNS = "id, event_name, event_date, start_time, place, description, link";

/**
 * Eventos que Quico ha marcado como `aprobado` en Supabase y aún no han pasado.
 * Cacheados una hora. Si no hay base de datos (tests, migración sin aplicar o caída), devuelve [] y la Agenda sigue igual.
 */
export async function getApprovedEvents(): Promise<IslandEvent[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  if (isFakeBackend() || !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  try {
    const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" }); // YYYY-MM-DD
    const { data, error } = await getSupabase()
      .from("event_submissions")
      .select(PUBLIC_COLUMNS)
      .eq("status", "aprobado")
      .gte("event_date", today)
      .order("event_date")
      .limit(20);
    if (error || !data) return [];
    return (data as ApprovedSubmission[]).map(fromSubmission).filter((e): e is IslandEvent => e !== null);
  } catch {
    return [];
  }
}
