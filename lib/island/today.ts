import { cacheLife } from "next/cache";
import { madridDay } from "./events";

/** Día de hoy en Formentera (YYYY-MM-DD), guardado como mucho una hora: la portada estática ya sale con la
 *  agenda de hoy (Google, móviles lentos y antes de hidratar). En el navegador manda la hora real. */
export async function islandToday() {
  "use cache";
  cacheLife("hours");
  return madridDay(new Date());
}
