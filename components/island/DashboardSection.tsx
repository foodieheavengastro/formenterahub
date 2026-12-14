import { islandToday } from "@/lib/island/today";
import { Dashboard } from "./Dashboard";

/** «Hoy en Formentera» con el día del servidor (hora de Madrid), para que salga bien antes de hidratar. */
export async function DashboardSection() {
  return <Dashboard today={await islandToday()} />;
}
