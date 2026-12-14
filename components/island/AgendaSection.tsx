import { Suspense } from "react";
import { getApprovedEvents } from "@/lib/island/community-events";
import { islandToday } from "@/lib/island/today";
import { Agenda } from "./Agenda";

async function AgendaWithCommunity({ today }: { today: string }) {
  return <Agenda extra={await getApprovedEvents()} today={today} />;
}

/** Agenda con las citas fijas y, cuando cargan, los eventos de la comunidad aprobados a mano. */
export async function AgendaSection() {
  const today = await islandToday();
  return (
    <Suspense fallback={<Agenda today={today} />}>
      <AgendaWithCommunity today={today} />
    </Suspense>
  );
}
