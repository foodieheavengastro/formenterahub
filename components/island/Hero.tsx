"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BEACHES } from "@/lib/island/beaches";
import { NAV } from "@/lib/island/nav";
import { BEACH_PHOTOS, PHOTOS, small } from "@/lib/island/photos";
import { formatClock, nextSunset } from "@/lib/island/sun";
import { describeWeather } from "@/lib/island/weather-labels";
import { CALM_KMH, EXPOSURE_LABEL, directionFromDeg, rankByWind } from "@/lib/island/wind";
import { askAssistant } from "./Assistant";
import { IconArrowUpRight, IconBriefcase, IconCalendar, IconChat, IconCompass, IconFork, IconHome, IconPin, IconSunset, IconThermo, IconWaves, IconWind } from "./icons";
import { useIsland, useNow } from "./IslandProvider";
import { Mark } from "./SiteHeader";
import { wrap } from "./ui";

const PHOTO = PHOTOS.island;

/** Puntos sobre la foto aérea (fracción del ancho y alto de la imagen original). */
// Posiciones sobre la foto aérea (en la foto el norte queda abajo a la izquierda).
const HOTSPOTS = [
  { id: "mola", x: 0.27, y: 0.165, title: "La Mola", text: "La meseta del este: faro, molinos y mercado de artesanía en temporada.", href: "#agenda" },
  { id: "pudent", x: 0.49, y: 0.45, title: "Estany Pudent", text: "El lago grande, junto a Ses Salines. En otoño y primavera, flamencos.", href: "#planes" },
  { id: "barbaria", x: 0.88, y: 0.3, title: "Cap de Barbaria", text: "El faro del sur, sobre el acantilado. Uno de los mejores atardeceres de la isla.", href: "#planes" },
];

/** Coloca los puntos sobre la imagen aunque se recorte con object-fit: cover. */
function useCoverPoints(ref: React.RefObject<HTMLDivElement | null>) {
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return (x: number, y: number) => {
    if (!box) return null;
    const scale = Math.max(box.w / PHOTO.width, box.h / PHOTO.height);
    const ox = (box.w - PHOTO.width * scale) / 2;
    const oy = (box.h - PHOTO.height * scale) * 0.48;
    const left = ox + x * PHOTO.width * scale;
    const top = oy + y * PHOTO.height * scale;
    if (left < 40 || top < 120 || left > box.w - 40 || top > box.h - 40) return null;
    return { left, top };
  };
}

function Hotspots({ frame }: { frame: React.RefObject<HTMLDivElement | null> }) {
  const place = useCoverPoints(frame);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      {HOTSPOTS.map((h) => {
        const pos = place(h.x, h.y);
        if (!pos) return null;
        const on = open === h.id;
        return (
          <div key={h.id} className={`absolute hidden lg:block ${on ? "z-40" : "z-30"}`} style={{ left: pos.left, top: pos.top }}>
            <a
              href={h.href}
              aria-label={`${h.title}: ${h.text}`}
              onMouseEnter={() => setOpen(h.id)}
              onMouseLeave={() => setOpen(null)}
              onFocus={() => setOpen(h.id)}
              onBlur={() => setOpen(null)}
              className="relative block -translate-x-1/2 -translate-y-1/2"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-white/50" />
              <span className="relative grid size-5 place-items-center rounded-full bg-white/90 shadow-lg">
                <span className="size-2 rounded-full bg-ink" />
              </span>
            </a>
            <div
              className={`glass pointer-events-none absolute top-4 left-4 w-60 rounded-2xl p-4 text-ink transition-all duration-300 ${on ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}
              role="tooltip"
            >
              <p className="font-semibold">{h.title}</p>
              <p className="mt-1 text-[14px] text-ink/85">{h.text}</p>
            </div>
          </div>
        );
      })}
    </>
  );
}

/** Destacado: las tres mejores playas de ahora, con contador y flechas. */
function FeaturedBeaches() {
  const { weather } = useIsland();
  const w = weather.data;
  const top = w ? rankByWind(BEACHES, w.windFrom, w.windSpeed).slice(0, 3) : BEACHES.slice(0, 3).map((b) => ({ item: b, exposure: null as never }));
  const calm = w ? w.windSpeed < CALM_KMH : false;
  const [i, setI] = useState(0);
  const cur = top[i % top.length];
  const photo = BEACH_PHOTOS[cur.item.id];
  return (
    <div className="glass flex gap-4 rounded-[28px] p-3 pr-5">
      <a href="#playas" aria-label={`${cur.item.name}: ver las playas de hoy`} className="relative block size-20 shrink-0 min-[360px]:size-24 overflow-hidden rounded-[20px] bg-stone sm:size-[132px] sm:rounded-[22px]">
        {photo ? (
          <Image key={photo.src} src={small(photo).src} alt="" width={500} height={500} sizes="132px" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full place-items-center text-clay">
            <IconPin className="size-8" />
          </span>
        )}
      </a>
      <div className="flex min-w-0 flex-1 flex-col py-1">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow truncate text-ink/85 max-sm:tracking-[0.08em]">Playa de hoy</p>
          <p className="tabular shrink-0 text-[13px] font-semibold whitespace-nowrap text-ink/85 max-[359px]:hidden">
            0{(i % top.length) + 1} / 0{top.length}
          </p>
        </div>
        <p className="mt-1 font-display text-[24px] leading-tight font-bold tracking-[-0.02em]">{cur.item.name}</p>
        <p className="text-[14px] text-ink/85">
          {!w ? "Consultando el viento…" : calm ? "Casi no sopla: vale casi cualquiera" : EXPOSURE_LABEL[cur.exposure]}
        </p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex gap-1 max-[359px]:hidden">
            {top.map((_, n) => (
              <span key={n} className={`h-1 rounded-full transition-all ${n === i % top.length ? "w-6 bg-ink" : "w-3 bg-ink/20"}`} />
            ))}
          </div>
          <div className="ml-auto flex gap-1.5">
            <button
              type="button"
              aria-label="Playa anterior"
              onClick={() => setI((n) => (n + top.length - 1) % top.length)}
              className="grid size-9 place-items-center rounded-full bg-white/80 transition hover:bg-white"
            >
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M13.5 8h-10M7.5 3.5 3 8l4.5 4.5" />
              </svg>
            </button>
            <button type="button" aria-label="Playa siguiente" onClick={() => setI((n) => (n + 1) % top.length)} className="grid size-9 place-items-center rounded-full bg-ink text-white transition hover:bg-[#33312d]">
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TodayStats() {
  const { weather } = useIsland();
  const now = useNow(60_000);
  const w = weather.data;
  const sunset = now ? nextSunset(now) : null;
  const items = [
    { icon: <IconThermo className="size-6" />, value: w ? `${Math.round(w.temperature)}°` : "…", label: w ? describeWeather(w.code) : "El tiempo" },
    { icon: <IconWind className="size-6" />, value: w ? `${Math.round(w.windSpeed)} km/h` : "…", label: w ? `Viento ${directionFromDeg(w.windFrom).id}` : "Viento" },
    { icon: <IconSunset className="size-6" />, value: sunset ? formatClock(sunset.at) : "--:--", label: sunset?.isToday === false ? "Atardecer mañana" : "Atardecer" },
  ];
  return (
    <div className="glass grid grid-cols-3 divide-x divide-ink/10 rounded-[28px] px-1 py-6 min-[360px]:px-2">
      {items.map((it) => (
        <div key={it.label} className="min-w-0 px-1.5 min-[360px]:px-2.5 sm:px-4 lg:px-2.5">
          <span className="text-ink/70">{it.icon}</span>
          <p className="tabular mt-3 text-[16px] leading-none min-[360px]:text-[17px] sm:text-[20px] lg:text-[clamp(16px,1.4vw,21px)] font-semibold whitespace-nowrap" suppressHydrationWarning>
            {it.value}
          </p>
          <p className="mt-1 text-[13px] leading-tight text-ink/85">{it.label}</p>
        </div>
      ))}
    </div>
  );
}

function AskCard() {
  return (
    <button
      type="button"
      data-ask-card
      onClick={() => askAssistant("plan")}
      className="glass-dark group flex flex-col rounded-[28px] p-5 text-left transition-transform hover:-translate-y-0.5"
    >
      <div className="flex items-start justify-between">
        <span className="grid size-11 place-items-center rounded-full bg-white/10">
          <IconChat className="size-5" />
        </span>
        <span className="grid size-10 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-45">
          <IconArrowUpRight className="size-5" />
        </span>
      </div>
      <p className="mt-4 font-display text-[22px] leading-tight font-bold tracking-[-0.02em]">¿Qué quieres hacer hoy?</p>
      <p className="mt-1 text-[14px] text-white/70">Te planeo el día con el viento de ahora.</p>
      <span className="mt-4 h-0.5 w-full rounded-full bg-white/15">
        <span className="block h-full w-1/3 rounded-full bg-white/70 transition-all duration-500 group-hover:w-full" />
      </span>
    </button>
  );
}

const DOCK = [
  { href: "#", label: "Inicio", icon: IconHome },
  { href: "#playas", label: "Playas", icon: IconWaves },
  { href: "#planes", label: "Planes", icon: IconCompass },
  { href: "#agenda", label: "Agenda", icon: IconCalendar },
  { href: "#sitios", label: "Comer", icon: IconFork },
  { href: "#trabajo", label: "Trabajo", icon: IconBriefcase },
];

export function Hero() {
  const frame = useRef<HTMLDivElement>(null);
  return (
    <section data-enter aria-labelledby="hero-h" className="relative isolate overflow-hidden pt-3 pb-6 md:pt-5 md:pb-10 lg:pb-[72px]">
      {/* Fondo: la misma foto, desenfocada y apagada, como marco */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Image src="/img/photo-f124923756-500.webp" alt="" fill sizes="50vw" className="scale-110 object-cover opacity-35 blur-2xl saturate-50" />
        <div className="absolute inset-0 bg-gradient-to-b from-mist/40 via-mist/70 to-[#eef8f6]" />
        {/* Escritorio: mar a los lados de la portada */}
        <div className="sea-hero">
          <span className="sea-hero-rizos" />
          <span className="sea-hero-salpas sea-hero-izq" />
          <span className="sea-hero-salpas sea-hero-der" />
          <span className="sea-hero-posidonia" />
        </div>
      </div>

      <div className={wrap}>
        <div ref={frame} className="relative flex min-h-[calc(100svh-40px)] flex-col overflow-hidden rounded-[32px] bg-ink shadow-[0_24px_36px_-28px_rgba(6,50,74,.55)] lg:min-h-[760px]">
          <Image src={PHOTO.src} alt={PHOTO.alt} fill priority sizes="(min-width: 1280px) 1240px, 100vw" className="object-cover object-[50%_48%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0f0e0c]/80 via-[#0f0e0c]/35 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0f0e0c]/45 via-transparent to-[#0f0e0c]/60" />
          <Hotspots frame={frame} />

          {/* Barra superior dentro de la portada */}
          <div data-hero-bar className="relative z-20 flex items-center justify-between gap-4 p-4 md:p-6">
            <Link href="/" aria-label="FormenteraHub, inicio">
              <Mark tone="light" />
            </Link>
            <nav aria-label="Secciones de la portada" className="glass hidden rounded-full p-1.5 lg:block">
              <ul className="flex">
                <li>
                  <a href="#" aria-current="page" className="block rounded-full bg-ink px-5 py-2 text-[15px] font-medium text-white">
                    Inicio
                  </a>
                </li>
                {NAV.slice(0, 5).map((n) => (
                  <li key={n.href}>
                    <a href={n.href} className="block rounded-full px-4 py-2 text-[15px] font-medium text-ink/80 transition-colors hover:text-ink">
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => askAssistant()} aria-label="Preguntar al asistente" className="glass grid size-12 place-items-center rounded-full">
                <IconChat className="size-5" />
              </button>
              <a id="hero-action" href="#playas" className="btn btn-primary btn-arrow hidden whitespace-nowrap lg:inline-flex">
                Ver la playa de hoy
                <span className="btn-circle">
                  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" />
                  </svg>
                </span>
              </a>
            </div>
          </div>

          {/* Barra lateral de iconos */}
          <nav aria-label="Accesos rápidos" className="glass absolute top-1/2 left-6 z-20 hidden -translate-y-1/2 flex-col gap-1 rounded-full p-2 xl:flex">
            {DOCK.map((d, n) => (
              <a
                key={d.label}
                href={d.href}
                title={d.label}
                aria-label={d.label}
                className={`grid size-12 place-items-center rounded-full transition-colors ${n === 0 ? "bg-ink text-white" : "text-ink/75 hover:bg-white/70 hover:text-ink"}`}
              >
                <d.icon className="size-5" />
              </a>
            ))}
          </nav>

          {/* Titular */}
          <div className="relative z-10 px-5 pt-6 md:px-12 md:pt-10 xl:pl-32">
            <p className="enter eyebrow text-white/75">Playas — Planes — Trabajo</p>
            <h1 id="hero-h" className="enter mt-4 max-w-4xl font-display text-[clamp(30px,8.4vw,88px)] leading-[0.92] lg:text-[clamp(42px,6vw,88px)] font-bold tracking-[-0.03em] text-white uppercase" style={{ "--d": "80ms" } as React.CSSProperties}>
              <span className="sr-only">FormenteraHub: </span>Formentera, <span className="accent !text-[#ecc9a2]">al día</span>
            </h1>
            <p className="enter mt-5 max-w-md text-[18px] text-white/85" style={{ "--d": "160ms" } as React.CSSProperties}>
              La guía útil de la isla, todo el año: la playa según el viento, qué hacer hoy, dónde comer y trabajo para la temporada.
            </p>
            <div className="enter mt-7 flex flex-wrap items-center gap-4" style={{ "--d": "240ms" } as React.CSSProperties}>
              <button type="button" onClick={() => askAssistant("plan")} className="btn btn-arrow bg-white text-ink hover:bg-white/90 [&>.btn-circle]:!bg-ink [&>.btn-circle]:!text-white">
                Planéame el día
                <span className="btn-circle">
                  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" />
                  </svg>
                </span>
              </button>
              <a href="#playas" className="group flex items-center gap-3 font-semibold text-white">
                <span className="glass grid size-12 place-items-center rounded-full text-ink transition-transform group-hover:scale-105">
                  <IconWaves className="size-5" />
                </span>
                Ver el mapa del viento
              </a>
            </div>
          </div>

          {/* Lista vertical, arriba a la derecha */}
          <ul className="absolute top-28 right-8 z-10 hidden border-l border-white/35 pl-4 text-[12px] font-semibold tracking-[0.18em] text-white/80 uppercase xl:block">
            <li>Playas según el viento</li>
            <li className="mt-1">Agenda de la isla</li>
            <li className="mt-1">Trabajo de temporada</li>
            <li className="mt-1">Todo el año</li>
          </ul>

          {/* Tarjetas sobre la foto */}
          <div className="relative z-20 mt-auto grid grid-cols-1 gap-4 p-4 pt-10 md:p-6 md:pt-12 lg:grid-cols-[1.25fr_1fr_0.8fr] xl:pl-32">
            <FeaturedBeaches />
            <TodayStats />
            <AskCard />
          </div>
        </div>
      </div>
    </section>
  );
}
