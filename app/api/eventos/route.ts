import { getApprovedEvents } from "@/lib/island/community-events";

/** Eventos de la comunidad aprobados a mano, para el panel «Próximos eventos» y el asistente. Solo campos públicos. */
export async function GET() {
  return Response.json(await getApprovedEvents());
}
