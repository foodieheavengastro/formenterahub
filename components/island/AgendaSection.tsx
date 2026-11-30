import { Suspense } from "react";
import { getApprovedEvents } from "@/lib/island/community-events";
import { Agenda } from "./Agenda";

async function AgendaWithCommunity() {
  return <Agenda extra={await getApprovedEvents()} />;
}

/** Agenda con las citas fijas y, cuando cargan, los eventos de la comunidad aprobados a mano. */
export function AgendaSection() {
  return (
    <Suspense fallback={<Agenda />}>
      <AgendaWithCommunity />
    </Suspense>
  );
}
