"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { mapsRoute, mapsSearch } from "@/lib/island/beaches";
import { PHOTOS } from "@/lib/island/photos";
import { byOpenFirst, placeStatus, splitClosedForSeason, type OpenState } from "@/lib/island/opening";
import { AREAS, PLACES, PLACE_CATEGORIES, isOffSeason, priceLabel, type PlaceCategory } from "@/lib/island/places";
import { IconSearch } from "./icons";
import { useIsland, useNow } from "./IslandProvider";
import { MyList } from "./MyList";
import { Filter, HeartButton, SectionHead, wrap } from "./ui";

const STATE_STYLE: Record<OpenState, string> = {
  open: "bg-teal-soft text-teal",
  unknown: "bg-stone text-muted",
  closed: "bg-alert-soft text-alert",
};

const TINT: Record<PlaceCategory, string> = {
  comer: "bg-[#fff1e6] text-coral",
  chiringuito: "bg-ocean-soft text-ocean",
  cafe: "bg-[#f4efe6] text-[#7a4f1d]",
  noche: "bg-[#eeeaf8] text-[#4b3a8c]",
};

export function Places() {
  const [cat, setCat] = useState<PlaceCategory | "todo">("todo");
  const [area, setArea] = useState<string>("");
  const [q, setQ] = useState("");
  const [showSeasonal, setShowSeasonal] = useState(false);
  const now = useNow(60_000);
  const offSeason = now ? isOffSeason(now) : false;
  const { hours } = useIsland();

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const found = PLACES.filter(
      (p) =>
        (cat === "todo" || p.category === cat) &&
        (!area || p.area === area) &&
        (!term || `${p.name} ${p.kind} ${p.area} ${p.text}`.toLowerCase().includes(term)),
    );
    // Primero los abiertos ahora; los cerrados, al final.
    return byOpenFirst(found, now, hours);
  }, [cat, area, q, now, hours]);

  // En invierno, los cerrados por temporada se pliegan (en el móvil eran muchas tarjetas seguidas).
  // Si se busca o se elige una zona, salen todos.
  const searching = q.trim() !== "" || area !== "";
  const { shown, closedForSeason } = useMemo(() => splitClosedForSeason(list, now, hours), [list, now, hours]);
  const folded = !searching && !showSeasonal ? closedForSeason : [];
  const visible = folded.length ? shown : list;

  return (
    <section id="sitios" aria-labelledby="sitios-titulo" className="scroll-mt-20 pt-40 pb-20 md:pt-28 md:pb-28">
      <div className={wrap}>
        <SectionHead
          id="sitios"
          title="Dónde comer y beber"
          line="Restaurantes, chiringuitos, cafés y bares conocidos de la isla. Sus fotos, horarios y opiniones, en su ficha de Google Maps."
        />

        <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Tipo de sitio">
            <Filter active={cat === "todo"} onClick={() => setCat("todo")}>
              Todo
            </Filter>
            {PLACE_CATEGORIES.map((c) => (
              <Filter key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>
                {c.name}
              </Filter>
            ))}
          </div>
          <div className="flex gap-2">
            <label className="relative flex-1 lg:w-64">
              <span className="sr-only">Buscar un sitio</span>
              <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: arroz, Es Caló…" className="field !pl-11" />
            </label>
            <label>
              <span className="sr-only">Zona</span>
              <select value={area} onChange={(e) => setArea(e.target.value)} className="field font-medium">
                <option value="">Toda la isla</option>
                {AREAS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {offSeason && (
          <p className="mt-4 rounded-2xl bg-[#fdf1dd] px-4 py-3 text-[15px] text-[#7a4300]">
            De noviembre a abril muchos sitios de temporada cierran. Te enseñamos los que abren; confirma el horario en Google Maps antes de ir.
          </p>
        )}

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <div className="relative hidden min-h-[300px] overflow-hidden rounded-[20px] lg:row-span-2 lg:block">
            <Image src={PHOTOS.paella.src} alt={PHOTOS.paella.alt} width={PHOTOS.paella.width} height={PHOTOS.paella.height} sizes="400px" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06131f]/85 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <p className="text-[22px] leading-tight font-bold">La cocina de la isla</p>
              <p className="mt-1 text-white/85">Arroces, pescado del día y peix sec, mejor junto al mar.</p>
            </div>
          </div>

          {list.length === 0 ? (
            <p className="card p-6 text-muted md:col-span-2">No hay sitios con esos filtros. Prueba con toda la isla.</p>
          ) : visible.length === 0 ? (
            <p className="card p-6 text-muted md:col-span-2">Ahora no abre ninguno de este tipo: todos son de temporada.</p>
          ) : (
            visible.map((p) => (
              <article key={p.id} className="card card-link flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className={`badge ${TINT[p.category]}`}>{PLACE_CATEGORIES.find((c) => c.id === p.category)?.name}</span>
                  <HeartButton id={`sitio:${p.id}`} label={p.name} />
                </div>
                <h3 className="mt-2 text-[20px] leading-tight">{p.name}</h3>
                {now && (() => {
                  const st = placeStatus(p, now, hours[p.id]);
                  return (
                    <p className={`mt-2 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold ${STATE_STYLE[st.state]}`}>
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                      {st.label}
                    </p>
                  );
                })()}
                <p className="mt-1 text-[15px] text-muted">
                  {p.kind} · {p.area}
                  {p.price && <span className="tabular font-semibold text-ink"> · {priceLabel(p.price)}</span>}
                </p>
                <p className="mt-2 text-[15px]">{p.text}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <a href={mapsSearch(p.query)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" aria-label={`Ver en Google Maps: ${p.name} (fotos, horario y opiniones)`}>
                    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
                      <path fill="#1a73e8" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Z" />
                      <circle cx="12" cy="9" r="2.6" fill="#fff" />
                    </svg>
                    Ver en Google Maps
                  </a>
                  <a href={mapsRoute(p.query)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                    Cómo llegar
                  </a>
                </div>
              </article>
            ))
          )}
        </div>

        {!searching && closedForSeason.length > 0 && (
          <button
            type="button"
            aria-expanded={showSeasonal}
            onClick={() => setShowSeasonal((v) => !v)}
            className="btn btn-secondary mt-6 w-full sm:w-auto"
          >
            {showSeasonal
              ? "Ocultar los sitios de temporada"
              : `Ver también ${closedForSeason.length} ${closedForSeason.length === 1 ? "sitio" : "sitios"} de temporada (suelen cerrar en invierno)`}
          </button>
        )}

        <p className="mt-6 text-[15px] text-muted">
          Precio por persona, orientativo: € hasta 20, €€ de 20 a 40, €€€ de 40 a 70, €€€€ más de 70. ¿Tienes un negocio?{" "}
          <a href="/negocio" className="font-semibold text-ocean underline">
            Aparece en FormenteraHub
          </a>
          .
        </p>

        <MyList />
      </div>
    </section>
  );
}
