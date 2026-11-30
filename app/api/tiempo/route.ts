import { getWeather } from "@/lib/island/weather";

export async function GET() {
  const weather = await getWeather();
  if (!weather) return Response.json({ error: "sin datos" }, { status: 503 });
  return Response.json(weather);
}
