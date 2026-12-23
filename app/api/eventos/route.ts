import { connection } from "next/server";
import { getApprovedEvents } from "@/lib/island/community-events";

/** Eventos de la comunidad aprobados a mano, para el panel «Próximos eventos» y el asistente. Solo campos públicos.
 *  Se responde en cada visita (`connection`), como `/api/tiempo`: si no, un evento retirado podía seguir saliendo días. */
export async function GET() {
  await connection();
  return Response.json(await getApprovedEvents(), { headers: { "Cache-Control": "no-store" } });
}
