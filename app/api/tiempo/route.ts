import { connection } from "next/server";
import { getWeather } from "@/lib/island/weather";

/** Se responde en cada visita (`connection`): prerenderizada, Vercel servía el viento de hace días a la primera visita. */
export async function GET() {
  await connection();
  const weather = await getWeather();
  const headers = { "Cache-Control": "no-store" };
  if (!weather) return Response.json({ error: "sin datos" }, { status: 503, headers });
  return Response.json(weather, { headers });
}
