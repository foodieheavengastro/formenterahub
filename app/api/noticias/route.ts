import { connection } from "next/server";
import { getNews } from "@/lib/island/news";

/** Noticias de ahora, para cuando la portada guardada las trae viejas (ver `NewsList`). */
export async function GET() {
  await connection();
  return Response.json(await getNews(), { headers: { "Cache-Control": "no-store" } });
}
