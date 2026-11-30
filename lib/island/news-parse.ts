// Lectura de feeds RSS sin dependencias. Solo titulares, un resumen corto y el enlace al original.

export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  link: string;
  date: string; // ISO
  source: string;
  kind: "evento" | "noticia";
};

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", laquo: "«", raquo: "»", ndash: "–", mdash: "—" };

export function decode(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

function strip(html: string) {
  return decode(decode(html))
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .replace(/The post .* appeared first on .*$/i, "")
    .replace(/La entrada .* se publicó primero en .*$/i, "")
    .trim();
}

function tag(block: string, name: string) {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1].trim() : "";
}

const EVENT = /fiesta|festes|concierto|concert|mercad|festival|feria|fira|agenda|exposici|navidad|nadal|encendido|programa|actuaci|carrera|cursa|teatro|cine|taller|celebra|procesi|jornada/i;

/** Recorta en la última palabra completa. */
export function excerpt(text: string, max = 180) {
  if (text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(" ", max)).replace(/[,.;:]$/, "") + "…";
}

export function parseRss(xml: string, source: string): NewsItem[] {
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
  return items
    .map((block) => {
      const title = strip(tag(block, "title"));
      const link = decode(tag(block, "link")).trim();
      const pub = tag(block, "pubDate") || tag(block, "dc:date");
      const date = pub ? new Date(pub) : null;
      const summary = excerpt(strip(tag(block, "description")));
      if (!title || !link || !date || Number.isNaN(date.getTime())) return null;
      return {
        id: link,
        title,
        summary,
        link,
        date: date.toISOString(),
        source,
        kind: EVENT.test(`${title} ${summary}`) ? "evento" : "noticia",
      } satisfies NewsItem;
    })
    .filter((x): x is NewsItem => x !== null);
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .split(" ")
    .filter((w) => w.length > 3);

/** Quita noticias repetidas entre medios (mismo tema con titular casi igual). */
export function dedupe(items: NewsItem[]) {
  const out: NewsItem[] = [];
  for (const it of items.sort((a, b) => b.date.localeCompare(a.date))) {
    const words = new Set(norm(it.title));
    const dup = out.some((o) => {
      const other = norm(o.title);
      const shared = other.filter((w) => words.has(w)).length;
      return shared / Math.max(1, Math.min(words.size, other.length)) >= 0.7;
    });
    if (!dup) out.push(it);
  }
  return out;
}
