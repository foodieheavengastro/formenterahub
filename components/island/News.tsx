import { Suspense } from "react";
import { wrap } from "@/lib/island/layout";
import { NEWS_SOURCES, getNews } from "@/lib/island/news";
import { NewsList } from "./NewsList";

async function NewsContent() {
  const { items, updatedAt } = await getNews();
  return <NewsList items={items} updatedAt={updatedAt} sources={NEWS_SOURCES.map(({ name, home }) => ({ name, home }))} />;
}

/** Noticias y novedades de la isla, leídas de los medios locales. */
export function News() {
  return (
    <section id="noticias" aria-labelledby="noticias-titulo" className={`${wrap} scroll-mt-20 pt-16 pb-24 md:pt-24 md:pb-32`}>
      <h2 id="noticias-titulo" className="section-title">
        Noticias y <span className="accent">novedades</span>
      </h2>
      <Suspense fallback={<p className="card mt-8 p-6 text-muted">Buscando las últimas noticias de la isla…</p>}>
        <NewsContent />
      </Suspense>
    </section>
  );
}
