"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { BEACHES, mapsPlace } from "@/lib/island/beaches";
import { BEACH_PHOTOS, small } from "@/lib/island/photos";
import { CALM_KMH, DIRECTIONS, EXPOSURE_LABEL, directionFromDeg, rankByWind, type DirectionId, type Exposure } from "@/lib/island/wind";
import { ZONES, type Zone } from "@/lib/island/zones";
import { IconChevron, IconPin } from "./icons";
import { EXPOSURE_COLOR, IslandMap } from "./IslandMap";
import { useIsland } from "./IslandProvider";
import { Arrow, HeartButton, SectionHead, wrap } from "./ui";

const SIMULATED_KMH = 25;
const DIR_NAMES: Record<string, string> = { N: "Norte", NE: "Noreste", E: "Este", SE: "Sureste", S: "Sur", SO: "Suroeste", O: "Oeste", NO: "Noroeste" };

/** Fondo suave de cada estado para las etiquetas. */
export const EXPOSURE_BG: Record<Exposure, string> = {
  calma: "#e7f1f8",
  protegida: "#e4f4ea",
  regular: "#fdf1dd",
  expuesta: "#fde9e7",
};

export function WindBeaches() {
  const { weather, retryWeather } = useIsland();
  const [sim, setSim] = useState<DirectionId | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [zone, setZone] = useState<Zone["id"] | null>(null);
  const [all, setAll] = useState(false);
  const [simOpen, setSimOpen] = useState(false);

  const live = weather.data;
  const simDir = sim ? DIRECTIONS.find((d) => d.id === sim)! : null;
  const windFrom = simDir ? simDir.deg : (live?.windFrom ?? null);
  const speed = simDir ? SIMULATED_KMH : (live?.windSpeed ?? 0);
  // Sin datos (cargando o error) no hay clasificación: no se inventa un orden.
  const state: "loading" | "error" | "calm" | "wind" =
    windFrom === null ? (weather.status === "error" ? "error" : "loading") : speed < CALM_KMH ? "calm" : "wind";
  const ranked = state === "wind";

  const base = useMemo<{ item: (typeof BEACHES)[number]; exposure: Exposure | null }[]>(
    () => (windFrom === null ? BEACHES.map((b) => ({ item: b, exposure: null })) : rankByWind(BEACHES, windFrom, speed)),
    [windFrom, speed],
  );
  const list = useMemo(() => {
    const z = zone ? ZONES.find((x) => x.id === zone)! : null;
    return z ? base.filter((r) => z.beaches.includes(r.item.id)) : base;
  }, [base, zone]);
  const zoneData = zone ? ZONES.find((x) => x.id === zone)! : null;
  const limit = zone ? list.length : 6;
  const shown = all ? list : list.slice(0, limit);
  const dirId = windFrom === null ? null : directionFromDeg(windFrom).id;

  const statusLine = {
    loading: "Consultando el viento de ahora…",
    error: "",
    calm: `${sim ? "Simulando" : "Ahora sopla"} viento flojo del ${windFrom !== null ? directionFromDeg(windFrom).name : ""}, ${Math.round(speed)} km/h: con tan poco viento, casi cualquier playa está bien.`,
    wind: `${sim ? "Simulando viento" : "Ahora sopla viento"} del ${windFrom !== null ? directionFromDeg(windFrom).name : ""} a ${Math.round(speed)} km/h${!sim && live ? `, con rachas de ${Math.round(live.windGusts)}` : ""}.`,
  }[state];

  return (
    <section id="playas" aria-labelledby="playas-titulo" className="mt-16 scroll-mt-20 bg-mist py-16 md:mt-20 md:py-24">
      <div className={wrap}>
        <SectionHead
          id="playas"
          title="La playa de hoy según el viento"
          line="Las playas que dan la espalda al viento quedan en calma. Las ordenamos con la previsión de Open-Meteo, cada 15 minutos."
        />

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_minmax(0,520px)] lg:items-start">
          <div className="min-w-0" aria-busy={state === "loading"}>
            {state === "error" ? (
              <div role="alert" className="card border-alert-soft p-5">
                <p className="text-[18px] font-semibold">No tenemos el viento ahora mismo.</p>
                <p className="mt-1 text-muted">Las playas van sin ordenar. Vuelve a intentarlo o prueba con un viento en el mapa.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={retryWeather} className="btn btn-primary btn-sm">
                    Reintentar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSimOpen(true);
                      setSim("N");
                    }}
                    className="btn btn-secondary btn-sm"
                  >
                    Probar con viento del norte
                  </button>
                </div>
              </div>
            ) : (
              <p className="card px-5 py-4 font-medium" aria-live="polite">
                {statusLine}
              </p>
            )}

            {zoneData && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="badge bg-ocean-soft text-ocean-dark">
                  Zona {zoneData.name.toLowerCase()}: {zoneData.title}
                </span>
                <button type="button" onClick={() => setZone(null)} className="link !min-h-9 text-[15px]">
                  Ver toda la isla
                </button>
              </div>
            )}

            <ol className="mt-4 grid gap-3">
              {shown.map(({ item: b, exposure }, i) => {
                const tip = dirId && exposure && exposure !== "calma" ? b.tips?.[dirId] : undefined;
                const big = BEACH_PHOTOS[b.id];
                const photo = big ? small(big) : undefined;
                return (
                  <li
                    key={b.id}
                    id={`playa-${b.id}`}
                    className={`card scroll-mt-28 p-3 transition-shadow ${selected === b.id ? "ring-2 ring-ocean/40" : ""} ${!all && i >= 3 ? "max-md:hidden" : ""}`}
                    onMouseEnter={() => setSelected(b.id)}
                  >
                    <div className="flex gap-4">
                      <div className="relative hidden size-28 shrink-0 overflow-hidden rounded-2xl bg-ocean-soft sm:block">
                        {photo ? (
                          <Image src={photo.src} alt="" width={photo.width} height={photo.height} sizes="112px" className="h-full w-full object-cover" />
                        ) : (
                          <span className="grid h-full place-items-center text-ocean">
                            <IconPin className="size-7" />
                          </span>
                        )}
                        {ranked && (
                          <span className="tabular absolute top-2 left-2 grid size-7 place-items-center rounded-full bg-white text-[13px] font-bold shadow">{i + 1}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 py-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <h3 className="text-[20px] leading-tight">{b.name}</h3>
                          {exposure && (
                            <span className="badge" style={{ background: EXPOSURE_BG[exposure], color: EXPOSURE_COLOR[exposure] }}>
                              <span className="size-1.5 rounded-full" style={{ background: EXPOSURE_COLOR[exposure] }} />
                              {EXPOSURE_LABEL[exposure]}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[15px] text-muted">
                          {b.area} · {b.sand === "arena" ? "arena" : b.sand === "roca" ? "rocas" : "arena y rocas"}
                          {b.sunset && " · buena para el atardecer"}
                        </p>
                        <p className="mt-2 text-[15px]">{b.text}</p>
                        {tip && <p className="mt-2 rounded-xl bg-teal-soft px-3 py-2 text-[15px] font-medium text-teal">{tip}</p>}
                        <a href={mapsPlace(b.name)} target="_blank" rel="noopener noreferrer" className="link text-[15px]">
                          Ver {b.name} en el mapa <Arrow />
                        </a>
                      </div>
                      <HeartButton id={`playa:${b.id}`} label={b.name} />
                    </div>
                  </li>
                );
              })}
            </ol>
            {list.length > 3 && (
              <button type="button" onClick={() => setAll((v) => !v)} className={`btn btn-secondary mt-4 w-full ${list.length <= limit ? "md:hidden" : ""}`}>
                {all ? "Ver menos playas" : `Ver las ${list.length} playas`}
              </button>
            )}
          </div>

          <div className="card min-w-0 overflow-hidden lg:sticky lg:top-[88px]">
            <IslandMap
              beaches={base.map((r) => ({ beach: r.item, exposure: r.exposure ?? "calma" }))}
              windFrom={windFrom}
              selected={selected}
              zone={zone}
              onZone={(z) => {
                setZone(z);
                setAll(true);
              }}
              onSelect={(id) => {
                setSelected(id);
                setAll(true);
                requestAnimationFrame(() => document.getElementById(`playa-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
              }}
            />
            <div className="p-5">
              <p className="text-[15px] text-muted">Toca una zona del mapa para ver sus playas.</p>

              {zoneData && (
                <div className="mt-4 flex gap-4 rounded-2xl bg-mist p-3">
                  <div className="size-20 shrink-0 overflow-hidden rounded-xl">
                    <Image src={small(zoneData.photo).src} alt={zoneData.photo.alt} width={500} height={500} sizes="80px" className="h-full w-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-[17px]">
                      {zoneData.name}: {zoneData.title}
                    </h3>
                    <p className="mt-1 text-[15px] text-muted">{zoneData.text}</p>
                  </div>
                </div>
              )}

              <div className="mt-4 border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => setSimOpen((v) => !v)}
                  aria-expanded={simOpen}
                  aria-controls="simulador"
                  className="flex min-h-11 w-full items-center justify-between font-semibold md:hidden"
                >
                  Probar otro viento
                  <IconChevron className={`size-5 transition-transform ${simOpen ? "rotate-180" : ""}`} />
                </button>
                <div id="simulador" className={`${simOpen ? "block" : "hidden"} md:block`}>
                  <p className="hidden text-[15px] font-semibold md:block">Probar otro viento</p>
                  <div className="mt-2 grid grid-cols-3 gap-1 rounded-2xl bg-mist p-1 sm:grid-cols-9" role="group" aria-label="Dirección del viento">
                    {[{ id: null, label: "Ahora", name: "Viento de ahora" }, ...DIRECTIONS.map((d) => ({ id: d.id, label: d.id, name: `Viento del ${DIR_NAMES[d.id].toLowerCase()}` }))].map((d) => {
                      const active = sim === d.id;
                      return (
                        <button
                          key={d.label}
                          type="button"
                          onClick={() => setSim(d.id as DirectionId | null)}
                          aria-pressed={active}
                          title={d.name}
                          className={`min-h-10 rounded-xl px-1 text-[14px] font-semibold transition-colors ${active ? "bg-white text-ink shadow" : "text-muted hover:text-ink"}`}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Leyenda">
                {(["protegida", "regular", "expuesta", "calma"] as const).map((e) => (
                  <li key={e} className="badge" style={{ background: EXPOSURE_BG[e], color: EXPOSURE_COLOR[e] }}>
                    <span className="size-1.5 rounded-full" style={{ background: EXPOSURE_COLOR[e] }} />
                    {e === "calma" ? `${EXPOSURE_LABEL[e]} (menos de ${CALM_KMH} km/h)` : EXPOSURE_LABEL[e]}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
