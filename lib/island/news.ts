import "server-only";
import { cacheLife } from "next/cache";
import { dedupe, parseRss, type NewsItem } from "./news-parse";

export type { NewsItem } from "./news-parse";

/** Fuentes con feed público y al día. Revisar cada temporada. */
export const NEWS_SOURCES = [
  { name: "Formentera Avui", url: "https://formenteraavui.com/feed/", home: "https://formenteraavui.com/" },
  { name: "La Voz de Ibiza", url: "https://www.lavozdeibiza.com/category/formentera/feed/", home: "https://www.lavozdeibiza.com/formentera/" },
  { name: "4mentera", url: "https://www.4mentera.com/feed/", home: "https://www.4mentera.com/" },
  // Sala de prensa del Consell (la web antigua consellinsulardeformentera.cat dejó de publicar en 2023). Publica poco.
  { name: "Consell de Formentera", url: "https://saladepremsa.consellformentera.com/feed/", home: "https://saladepremsa.consellformentera.com/" },
];

const MAX_AGE_DAYS = 45;

/** Noticias y eventos de la isla, cacheados una hora en el servidor. Si un medio falla, se usan los demás. */
export async function getNews(): Promise<{ items: NewsItem[]; updatedAt: string }> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  const results = await Promise.all(
    NEWS_SOURCES.map(async (s) => {
      try {
        const res = await fetch(s.url, {
          headers: { "User-Agent": "FormenteraHub/1.0 (guía local; lectura de titulares)", Accept: "application/rss+xml, application/xml" },
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return [];
        return parseRss(await res.text(), s.name);
      } catch {
        return [];
      }
    }),
  );
  const cutoff = Date.now() - MAX_AGE_DAYS * 86400000;
  const items = dedupe(results.flat().filter((it) => new Date(it.date).getTime() >= cutoff)).slice(0, 18);
  return { items, updatedAt: new Date().toISOString() };
}
