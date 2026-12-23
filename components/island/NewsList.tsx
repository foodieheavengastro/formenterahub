"use client";

import { useEffect, useState } from "react";
import { NEWS_MAX_AGE_MIN, formatReviewed, isStale } from "@/lib/island/freshness";
import type { NewsItem } from "@/lib/island/news-parse";
import { IconArrowUpRight } from "./icons";
import { useNow } from "./IslandProvider";
import { Filter } from "./ui";

function ago(iso: string, now: Date | null) {
  const d = new Date(iso);
  if (!now) return d.toLocaleDateString("es-ES", { day: "numeric", month: "short", timeZone: "Europe/Madrid" });
  const min = Math.round((now.getTime() - d.getTime()) / 60000);
  if (min < 60) return `hace ${Math.max(1, min)} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const days = Math.round(h / 24);
  if (days === 1) return "ayer";
  if (days < 7) return `hace ${days} días`;
  return d.toLocaleDateString("es-ES", { day: "numeric", month: "short", timeZone: "Europe/Madrid" });
}

function Kind({ kind }: { kind: NewsItem["kind"] }) {
  return kind === "evento" ? <span className="badge bg-[#f6ead9] text-[#7a4a1d]">Evento</span> : <span className="badge bg-ocean-soft text-ocean-dark">Noticia</span>;
}

type NewsData = { items: NewsItem[]; updatedAt: string };

/** Las noticias de la portada guardada. Si son de hace más de dos horas, pide las de ahora y las cambia; si falla, se quedan. */
function useFreshNews(initial: NewsData): NewsData {
  const [fresh, setFresh] = useState<NewsData | null>(null);
  const { updatedAt } = initial;
  useEffect(() => {
    if (!isStale(updatedAt, NEWS_MAX_AGE_MIN, new Date())) return;
    let alive = true;
    fetch("/api/noticias", { signal: AbortSignal.timeout(15000) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: NewsData) => alive && data.items.length > 0 && setFresh(data))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [updatedAt]);
  return fresh ?? initial;
}

export function NewsList({ sources, ...initial }: NewsData & { sources: { name: string; home: string }[] }) {
  const { items, updatedAt } = useFreshNews(initial);
  const [kind, setKind] = useState<"todo" | NewsItem["kind"]>("todo");
  const [more, setMore] = useState(false);
  const now = useNow(60_000);
  const list = items.filter((i) => kind === "todo" || i.kind === kind);
  const [first, ...rest] = list;
  const shown = more ? rest : rest.slice(0, 6);

  return (
    <>
      <p className="mt-3 text-[15px] text-muted">Se actualiza sola cada hora con los medios de la isla. Última revisión: {formatReviewed(updatedAt)}.</p>
      <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Tipo de noticia">
        <Filter active={kind === "todo"} onClick={() => setKind("todo")}>
          Todo
        </Filter>
        <Filter active={kind === "evento"} onClick={() => setKind("evento")}>
          Eventos y fiestas
        </Filter>
        <Filter active={kind === "noticia"} onClick={() => setKind("noticia")}>
          Noticias
        </Filter>
      </div>

      {!first ? (
        <p className="card mt-6 p-6 text-muted">Ahora mismo no hay novedades de este tipo. Vuelve en un rato: la sección se actualiza sola.</p>
      ) : (
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <a href={first.link} target="_blank" rel="noopener noreferrer" className="card card-link group flex flex-col justify-between !border-transparent !bg-deep p-7 text-white lg:row-span-2 md:p-9">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Kind kind={first.kind} />
                <span className="text-[14px] text-white/70" suppressHydrationWarning>
                  {first.source} · {ago(first.date, now)}
                </span>
              </div>
              <h3 className="mt-5 font-display text-[clamp(26px,2.6vw,36px)] leading-[1.08] wrap-anywhere font-bold tracking-[-0.02em]">{first.title}</h3>
              <p className="mt-4 text-[16px] wrap-anywhere text-white/75">{first.summary}</p>
            </div>
            <span className="mt-8 inline-flex items-center gap-2 font-semibold">
              Leer en {first.source}
              <span className="grid size-9 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-45">
                <IconArrowUpRight className="size-4" />
              </span>
            </span>
          </a>
          {shown.map((n) => (
            <a key={n.id} href={n.link} target="_blank" rel="noopener noreferrer" className="card card-link group flex flex-col p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Kind kind={n.kind} />
                <span className="text-[13px] text-muted" suppressHydrationWarning>
                  {n.source} · {ago(n.date, now)}
                </span>
              </div>
              <h3 className="mt-3 line-clamp-3 text-[18px] leading-snug wrap-anywhere">{n.title}</h3>
              <p className="mt-2 line-clamp-2 text-[15px] wrap-anywhere text-muted">{n.summary}</p>
              <span className="link mt-auto pt-2 text-[15px]">
                Leer la noticia <IconArrowUpRight className="arrow size-4" />
              </span>
            </a>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        {rest.length > 6 ? (
          <button type="button" onClick={() => setMore((v) => !v)} className="btn btn-secondary">
            {more ? "Ver menos" : `Ver ${rest.length - 6} más`}
          </button>
        ) : (
          <span />
        )}
        <p className="text-[14px] text-muted">
          Titulares de{" "}
          {sources.map((s, i) => (
            <span key={s.name}>
              {i > 0 && (i === sources.length - 1 ? " y " : ", ")}
              <a href={s.home} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
                {s.name}
              </a>
            </span>
          ))}
          . Cada noticia enlaza a su medio.
        </p>
      </div>
    </>
  );
}
