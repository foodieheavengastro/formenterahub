"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ACTIVITIES } from "@/lib/island/activities";
import { BEACHES, SUNSET_SPOTS, mapsRoute, mapsSearch } from "@/lib/island/beaches";
import { formatDay, ongoingEvents, upcomingEvents } from "@/lib/island/events";
import { byOpenFirst, placeStatus } from "@/lib/island/opening";
import { PLACES, isOffSeason, priceLabel } from "@/lib/island/places";
import { detectIntent, planDay, type Intent } from "@/lib/island/planner";
import { FERRIES, SERVICE_GROUPS, formatPhone } from "@/lib/island/services";
import { formatClock, nextSunset } from "@/lib/island/sun";
import { CALM_KMH, EXPOSURE_LABEL, directionFromDeg, rankByWind } from "@/lib/island/wind";
import { IconClose } from "./icons";
import { useIsland } from "./IslandProvider";
import { Arrow } from "./ui";

export const QUICK: { intent: Intent; label: string }[] = [
  { intent: "plan", label: "Planéame el día" },
  { intent: "playa", label: "¿A qué playa voy?" },
  { intent: "comer", label: "¿Dónde como?" },
  { intent: "salud", label: "Farmacia o médico" },
  { intent: "atardecer", label: "¿Dónde veo el atardecer?" },
  { intent: "agenda", label: "¿Qué hay estos días?" },
  { intent: "planes", label: "Rincones y excursiones" },
  { intent: "trabajo", label: "Busco trabajo" },
];

/** Abre el asistente desde cualquier parte de la página, con una pregunta ya hecha. */
export function askAssistant(intent?: Intent) {
  window.dispatchEvent(new CustomEvent("fh:ask", { detail: intent ?? null }));
}

type Msg = { from: "user" | "bot"; content: React.ReactNode };

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="link !min-h-9 text-[14px]">
      {children} <Arrow />
    </a>
  );
}

function Step({ time, title, children }: { time: string; title: string; children: React.ReactNode }) {
  return (
    <li className="relative pl-6">
      <span className="absolute top-1.5 left-0 size-2.5 rounded-full bg-ocean" />
      <p className="text-[12px] font-semibold tracking-wide text-ocean uppercase">{time}</p>
      <p className="font-semibold">{title}</p>
      <div className="text-[14px] text-muted">{children}</div>
    </li>
  );
}

export function Assistant() {
  const { weather, hours, communityEvents } = useIsland();
  const [open, setOpen] = useState(false);
  // Empieza oculto (igual en servidor y navegador); la primera comprobación decide.
  const [heroVisible, setHeroVisible] = useState(true);
  useEffect(() => {
    // El botón flotante aparece al salir de la portada (allí ya está la tarjeta del asistente).
    // Se oculta mientras se ve la tarjeta del asistente de la portada.
    // La tarjeta se busca en cada comprobación: React puede volver a pintarla.
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        // Toda la portada: en el móvil la tarjeta del asistente queda más abajo.
        const card = document.querySelector("[data-ask-card]")?.closest("section");
        if (!card) return setHeroVisible(false);
        const r = card.getBoundingClientRect();
        setHeroVisible(r.bottom > 0 && r.top < window.innerHeight);
      });
    };
    check();
    const late = setTimeout(check, 400);
    window.addEventListener("load", check);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(late);
      window.removeEventListener("load", check);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const answer = useCallback(
    (intent: Intent | null): React.ReactNode => {
      const now = new Date();
      const w = weather.data;
      const off = isOffSeason(now);
      switch (intent) {
        case "plan": {
          if (!w) return "Ahora mismo no tengo el viento, y sin él no puedo elegirte la playa. Prueba en un momento o mira el mapa de playas.";
          const p = planDay(w.windFrom, w.windSpeed, now);
          const sunset = nextSunset(now);
          return (
            <div>
              <p>
                Con viento del {directionFromDeg(w.windFrom).name} a {Math.round(w.windSpeed)} km/h, este es tu día:
              </p>
              <ol className="mt-3 grid gap-3">
                <Step time="Mañana" title={`Playa: ${p.beach.name}`}>
                  {p.calm ? "Casi no sopla, así que vale casi cualquiera; esta es de las más bonitas." : `${EXPOSURE_LABEL[p.exposure]} con este viento.`}{" "}
                  <Ext href={mapsRoute(`${p.beach.name}, Formentera`)}>Cómo llegar</Ext>
                </Step>
                {p.lunch && (
                  <Step time="Comida" title={p.lunch.name}>
                    {p.lunch.kind} en {p.lunch.area} {p.lunch.price ? `· ${priceLabel(p.lunch.price)}` : ""}. <Ext href={mapsSearch(p.lunch.query)}>Ver en Google Maps</Ext>
                  </Step>
                )}
                {p.afternoon && (
                  <Step time="Tarde" title={p.afternoon.name}>
                    {p.afternoon.text} <Ext href={mapsSearch(p.afternoon.query)}>Ver en el mapa</Ext>
                  </Step>
                )}
                <Step time={`Atardecer · ${formatClock(sunset.at)}`} title={p.sunset.name}>
                  <Ext href={mapsRoute(p.sunset.query)}>Cómo llegar</Ext>
                </Step>
                {p.dinner && (
                  <Step time="Cena" title={p.dinner.name}>
                    {p.dinner.kind} en {p.dinner.area}. <Ext href={mapsSearch(p.dinner.query)}>Ver en Google Maps</Ext>
                  </Step>
                )}
              </ol>
              {p.offSeason && <p className="mt-3 text-[14px] text-muted">Es temporada baja: te he propuesto sitios que suelen abrir todo el año, pero llama antes.</p>}
            </div>
          );
        }
        case "playa": {
          if (!w) return "Ahora mismo no tengo el viento. En la sección de playas puedes probar con cada dirección en el mapa.";
          const top = rankByWind(BEACHES, w.windFrom, w.windSpeed).slice(0, 3);
          return (
            <div>
              <p>
                {w.windSpeed < CALM_KMH
                  ? `Casi no sopla (${Math.round(w.windSpeed)} km/h): hoy vale casi cualquier playa. Mis tres favoritas:`
                  : `Sopla del ${directionFromDeg(w.windFrom).name} a ${Math.round(w.windSpeed)} km/h. Las más resguardadas:`}
              </p>
              <ul className="mt-2 grid gap-2">
                {top.map(({ item, exposure }) => (
                  <li key={item.id} className="rounded-xl bg-mist px-3 py-2">
                    <p className="font-semibold">
                      {item.name} <span className="text-[13px] font-medium text-muted">· {EXPOSURE_LABEL[exposure]}</span>
                    </p>
                    <Ext href={mapsRoute(`${item.name}, Formentera`)}>Cómo llegar</Ext>
                  </li>
                ))}
              </ul>
            </div>
          );
        }
        case "comer": {
          // Abiertos ahora primero; nunca los cerrados.
          const list = byOpenFirst(PLACES, now, hours)
            .filter((p) => placeStatus(p, now, hours[p.id]).state !== "closed")
            .slice(0, 4);
          return (
            <div>
              <p>{list.length === 0 ? "Ahora mismo no encuentro sitios abiertos. Mira la sección «Dónde comer»." : off ? "En temporada baja abren menos sitios. Estos abren ahora o todo el año:" : "Estos están abiertos o suelen abrir:"}</p>
              <ul className="mt-2 grid gap-2">
                {list.map((p) => (
                  <li key={p.id} className="rounded-xl bg-mist px-3 py-2">
                    <p className="font-semibold">
                      {p.name} <span className="text-[13px] font-medium text-muted">· {p.kind}, {p.area} {p.price ? `· ${priceLabel(p.price)}` : ""}</span>
                    </p>
                    <p className="text-[13px] font-semibold text-teal">{placeStatus(p, now, hours[p.id]).label}</p>
                    <div className="flex flex-wrap gap-x-4">
                      <Ext href={mapsSearch(p.query)}>Google Maps</Ext>
                      <Ext href={mapsRoute(p.query)}>Cómo llegar</Ext>
                    </div>
                  </li>
                ))}
              </ul>
              <a href="#sitios" className="link !min-h-9 text-[14px]">
                Ver todos los sitios <Arrow />
              </a>
            </div>
          );
        }
        case "salud": {
          const hospital = SERVICE_GROUPS.find((g) => g.id === "salud")!.items[0];
          const pharmacies = SERVICE_GROUPS.find((g) => g.id === "farmacias")!.items;
          return (
            <div>
              <p className="rounded-xl bg-alert-soft px-3 py-2 font-semibold text-alert">
                Si es una urgencia, llama al <a href="tel:112" className="underline">112</a>.
              </p>
              <p className="mt-2">
                {hospital.name}: {hospital.detail}{" "}
                <a href={`tel:+34${hospital.phone}`} className="font-semibold text-ocean underline">
                  {formatPhone(hospital.phone!)}
                </a>
              </p>
              <p className="mt-2 font-semibold">Farmacias</p>
              <ul className="mt-1 grid gap-1 text-[14px]">
                {pharmacies.map((f) => (
                  <li key={f.id}>
                    {f.name} ·{" "}
                    <a href={`tel:+34${f.phone}`} className="font-semibold text-ocean underline">
                      {formatPhone(f.phone!)}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[14px] text-muted">De noche, la farmacia de guardia está anunciada en la puerta de cada una.</p>
            </div>
          );
        }
        case "taxi": {
          const taxi = SERVICE_GROUPS.find((g) => g.id === "taxis")!.items[0];
          return (
            <p>
              {taxi.name}:{" "}
              <a href={`tel:+34${taxi.phone}`} className="font-semibold text-ocean underline">
                {formatPhone(taxi.phone!)}
              </a>
              . {taxi.detail} La isla también se recorre muy bien en bici o en moto de alquiler.
            </p>
          );
        }
        case "ferry":
          return (
            <div>
              <p>{FERRIES.text}</p>
              <ul className="mt-2 flex flex-wrap gap-x-4">
                {FERRIES.companies.map((c) => (
                  <li key={c.name}>
                    <Ext href={c.web}>{c.name}</Ext>
                  </li>
                ))}
              </ul>
            </div>
          );
        case "atardecer": {
          const s = nextSunset(now);
          return (
            <div>
              <p>
                {s.isToday ? "Hoy" : "Mañana"} el sol se pone a las <strong>{formatClock(s.at)}</strong>. Los mejores sitios miran al oeste:
              </p>
              <ul className="mt-2 grid gap-1">
                {SUNSET_SPOTS.map((sp) => (
                  <li key={sp.name} className="flex items-center justify-between gap-2 rounded-xl bg-mist px-3 py-1.5">
                    <span className="font-semibold">{sp.name}</span>
                    <Ext href={mapsRoute(sp.query)}>Cómo llegar</Ext>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[14px] text-muted">Llega 30 minutos antes: en verano Barbaria se llena.</p>
            </div>
          );
        }
        case "agenda": {
          const next = upcomingEvents(now, communityEvents)
            .map(({ e, days }) => ({ e, d: days ?? 0 }))
            .slice(0, 3);
          const ongoing = ongoingEvents(now, communityEvents);
          return (
            <div>
              <p>Lo próximo en la isla:</p>
              <ul className="mt-2 grid gap-1">
                {next.map(({ e, d }) => (
                  <li key={e.id} className="rounded-xl bg-mist px-3 py-1.5">
                    <span className="font-semibold">{e.name}</span>{" "}
                    <span className="text-[14px] text-muted">
                      · {formatDay(e.date!)} ({d === 0 ? "hoy" : d === 1 ? "mañana" : `en ${d} días`})
                    </span>
                  </li>
                ))}
              </ul>
              {ongoing.length > 0 && (
                <p className="mt-2 text-[14px]">
                  Y estos días: {ongoing.map((e) => `${e.name} (hasta el ${formatDay(e.until!)})`).join(", ")}.
                </p>
              )}
              <a href="#agenda" className="link !min-h-9 text-[14px]">
                Ver la agenda <Arrow />
              </a>
            </div>
          );
        }
        case "planes": {
          const picks = ACTIVITIES.filter((a) => a.type === "rincon" || a.type === "excursion").slice(0, 4);
          return (
            <div>
              <p>Algunos planes que no salen en todas las guías:</p>
              <ul className="mt-2 grid gap-1">
                {picks.map((a) => (
                  <li key={a.id} className="rounded-xl bg-mist px-3 py-1.5">
                    <span className="font-semibold">{a.name}</span> <span className="text-[14px] text-muted">· {a.area}</span>
                  </li>
                ))}
              </ul>
              <a href="#planes" className="link !min-h-9 text-[14px]">
                Ver los 12 planes <Arrow />
              </a>
            </div>
          );
        }
        case "trabajo":
          return (
            <div>
              <p>La temporada va de abril a octubre y lo mejor es buscar entre enero y marzo. Dos caminos:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Link href="/trabajo" className="btn btn-primary btn-sm">
                  Apuntarme a la bolsa
                </Link>
                <Link href="/trabajo#empresas" className="btn btn-secondary btn-sm">
                  Escribir a empresas
                </Link>
              </div>
            </div>
          );
        case "negocio":
          return (
            <div>
              <p>Si tienes un negocio en la isla, podemos enviarte candidatos o darte visibilidad en la guía.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Link href="/personal" className="btn btn-primary btn-sm">
                  Busco personal
                </Link>
                <Link href="/negocio" className="btn btn-secondary btn-sm">
                  Dar de alta mi negocio
                </Link>
              </div>
            </div>
          );
        default:
          return "No te he entendido del todo. Prueba con una de estas preguntas, o escribe cosas como «playa», «comer arroz», «farmacia», «ferry» o «trabajo».";
      }
    },
    [weather.data, hours, communityEvents],
  );

  const ask = useCallback(
    (intent: Intent | null, label: string) => {
      setMsgs((m) => [...m, { from: "user", content: label }, { from: "bot", content: answer(intent) }]);
    },
    [answer],
  );

  useEffect(() => {
    const onAsk = (e: Event) => {
      const intent = (e as CustomEvent<Intent | null>).detail;
      setOpen(true);
      if (intent) ask(intent, QUICK.find((q) => q.intent === intent)?.label ?? intent);
    };
    window.addEventListener("fh:ask", onAsk);
    return () => window.removeEventListener("fh:ask", onAsk);
  }, [ask]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLElement>("input")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    ask(detectIntent(q), q);
    setText("");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="asistente"
        tabIndex={heroVisible && !open ? -1 : 0}
        aria-hidden={heroVisible && !open}
        // En el móvil va dentro de la barra de abajo (SiteHeader le deja el hueco): suelta, tapaba el buscador y los titulares.
        className={`fixed right-5 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink shadow-[0_8px_20px_-12px_rgba(11,27,43,.5)] transition-transform hover:-translate-y-0.5 md:right-6 md:bottom-6 md:border-0 md:bg-ink md:px-5 md:text-white md:shadow-[0_12px_30px_-10px_rgba(11,27,43,.6)] ${open ? "max-md:hidden" : ""} ${heroVisible && !open ? "pointer-events-none translate-y-4 opacity-0" : "opacity-100"}`}
      >
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#5fd3c6] opacity-70" />
          <span className="relative inline-flex size-2.5 rounded-full bg-[#5fd3c6]" />
        </span>
        {open ? (
          "Cerrar"
        ) : (
          <>
            <span className="md:hidden">Pregúntame</span>
            <span className="max-md:hidden">¿Qué quieres hacer hoy?</span>
          </>
        )}
      </button>

      {open && (
        <div
          id="asistente"
          ref={panelRef}
          role="dialog"
          aria-label="Asistente de FormenteraHub"
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85svh] flex-col rounded-t-[24px] border border-line bg-white shadow-[0_-20px_60px_-20px_rgba(11,27,43,.35)] md:inset-x-auto md:right-6 md:bottom-24 md:max-h-[calc(100svh-130px)] md:w-[420px] md:rounded-[24px]"
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <p className="font-bold">Tu asistente en la isla</p>
              <p className="text-[13px] text-muted">Responde con los datos de hoy: viento, sol y agenda.</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar el asistente" className="grid size-10 place-items-center rounded-full bg-mist">
              <IconClose className="size-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4" aria-live="polite">
            <div className="rounded-2xl rounded-tl-md bg-mist px-4 py-3">
              ¡Hola! ¿Qué quieres hacer hoy? Elige una opción o escríbeme.
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK.map((q) => (
                <button key={q.intent} type="button" onClick={() => ask(q.intent, q.label)} className="chip !min-h-9 text-[14px]">
                  {q.label}
                </button>
              ))}
            </div>
            {msgs.map((m, n) => (
              <div key={n} className={`mt-3 flex ${m.from === "user" ? "justify-end" : ""}`}>
                <div
                  className={`max-w-[92%] px-4 py-3 text-[15px] ${
                    m.from === "user" ? "rounded-2xl rounded-tr-md bg-ocean text-white" : "rounded-2xl rounded-tl-md border border-line bg-white"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <form onSubmit={submit} className="flex gap-2 border-t border-line p-3">
            <label className="flex-1">
              <span className="sr-only">Tu pregunta</span>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe: playa, comer, farmacia…" className="field" />
            </label>
            <button type="submit" className="btn btn-primary !px-4" aria-label="Enviar pregunta">
              <Arrow className="size-5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
