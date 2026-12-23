"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ACTIVITIES } from "@/lib/island/activities";
import { mapsRoute, mapsSearch } from "@/lib/island/beaches";
import { dayFromISO, formatLongDay, ongoingEvents, upcomingEvents } from "@/lib/island/events";
import { small, type Photo } from "@/lib/island/photos";
import { byOpenFirst, placeStatus } from "@/lib/island/opening";
import { PLACES } from "@/lib/island/places";
import { SERVICE_GROUPS, formatPhone } from "@/lib/island/services";
import { IconBriefcase, IconPhone, IconPin } from "./icons";
import { useIsland, useNow } from "./IslandProvider";
import { Arrow, wrap } from "./ui";

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/* ---------- Agenda ---------- */
/** `today` (YYYY-MM-DD, día de Madrid en el servidor): ordena las citas antes de saber la hora del navegador.
 *  Hasta entonces no se dice «hoy», «mañana» ni «en N días», que podrían estar desfasados. */
function AgendaCard({ today }: { today?: string }) {
  const now = useNow(3_600_000);
  const { communityEvents } = useIsland();
  const ref = now ?? (today ? dayFromISO(today) : null);
  const next = upcomingEvents(ref, communityEvents)
    .map(({ e, days }) => ({ e, days: now ? days : null }))
    .slice(0, 3);
  // Citas de varios días que siguen abiertas (Mercat de Nadal, exposiciones…): las tres que acaban antes.
  const ongoing = ongoingEvents(ref, communityEvents).slice(0, 3);
  const month = ref?.getMonth() ?? 0;
  const marketsOpen = month >= 4 && month <= 9;
  return (
    <div className="card flex min-w-0 flex-col p-5 md:p-6">
      <h3 className="text-[20px]">Próximos eventos</h3>
      <ul className="mt-4 grid gap-3">
        {next.map(({ e, days }) => (
          <li key={e.id} className="flex min-w-0 items-center gap-3">
            <span className="grid w-14 shrink-0 place-items-center rounded-2xl bg-ocean-soft py-2 text-ocean">
              <span className="tabular text-[20px] leading-none font-bold">{e.date!.day}</span>
              <span className="text-[12px] font-semibold uppercase">{MONTHS[e.date!.month - 1]}</span>
            </span>
            <span className="min-w-0">
              <span className="line-clamp-2 font-semibold leading-snug break-words">{e.name}</span>
              <span className="block text-[14px] text-muted" suppressHydrationWarning>
                {e.place}
                {days !== null && ` · ${days === 0 ? "hoy" : days === 1 ? "mañana" : `en ${days} días`}`}
              </span>
            </span>
          </li>
        ))}
        {ongoing.length > 0 && (
          <li className="rounded-2xl bg-ocean-soft px-3 py-2 text-[14px]">
            <span className="font-semibold">Estos días:</span>{" "}
            <span className="text-muted" suppressHydrationWarning>
              {ongoing.map((e) => `${e.name} (hasta el ${e.until!.day} ${MONTHS[e.until!.month - 1]})`).join(" · ")}
            </span>
          </li>
        )}
        <li className="rounded-2xl bg-mist px-3 py-2 text-[14px]">
          <span className="font-semibold">Mercado de La Mola:</span>{" "}
          <span className="text-muted" suppressHydrationWarning>
            {marketsOpen ? "miércoles y domingos por la tarde" : "vuelve en mayo"}
          </span>
        </li>
      </ul>
      <a href="#agenda" className="link mt-auto pt-2 self-start">
        Ver la agenda <Arrow />
      </a>
    </div>
  );
}

/* ---------- Recomendado (rota solo, se puede pausar) ---------- */
type Pick = { tag: string; title: string; text: string; photo?: Photo; href: string; cta: string; external?: boolean };

/** `today`: día del servidor. Hasta saber la hora del navegador elige con él los sitios que abren en esta época,
 *  para que el carrusel no cambie de tamaño al hidratar (y Google también los vea). */
function usePicks(today?: string): Pick[] {
  const { hours } = useIsland();
  const clock = useNow(60_000);
  return useMemo(() => {
    const now = clock ?? (today ? dayFromISO(today) : null);
    const pharmacy = SERVICE_GROUPS.find((g) => g.id === "farmacias")!.items[0];
    const taxi = SERVICE_GROUPS.find((g) => g.id === "taxis")!.items[0];
    const acts = ACTIVITIES.filter((a) => ["espalmador", "torre-gavina", "punta-prima", "faro-mola"].includes(a.id));
    // Sitios para comer: abiertos ahora primero y nunca los cerrados (antes de hidratar aún no hay horarios: cuenta solo la temporada).
    const eat = now
      ? byOpenFirst(PLACES, now, hours)
          .filter((p) => placeStatus(p, now, hours[p.id]).state !== "closed")
          .slice(0, 3)
      : [];
    return [
      ...acts.map((a) => ({ tag: "Plan", title: a.name, text: a.text, photo: a.photo, href: "#planes", cta: "Ver planes" })),
      ...eat.map((p) => ({ tag: placeStatus(p, now!, hours[p.id]).state === "open" ? "Abierto ahora" : p.kind, title: p.name, text: p.text, href: mapsSearch(p.query), cta: "Ver en Google Maps", external: true })),
      { tag: "Servicio", title: taxi.name, text: taxi.detail ?? "", href: `tel:+34${taxi.phone}`, cta: `Llamar al ${formatPhone(taxi.phone!)}` },
      { tag: "Servicio", title: pharmacy.name, text: pharmacy.address ?? "", href: `tel:+34${pharmacy.phone}`, cta: `Llamar al ${formatPhone(pharmacy.phone!)}` },
    ];
  }, [hours, clock, today]);
}

function RecommendedCard({ today }: { today?: string }) {
  const picks = usePicks(today);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (paused || hover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % picks.length), 6000);
    return () => clearInterval(id);
  }, [paused, hover, picks.length]);

  const current = i % picks.length;
  const p = picks[current];
  return (
    <div className="card flex flex-col overflow-hidden" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} aria-roledescription="carrusel">
      <div className="relative aspect-[16/9] bg-ocean-soft">
        {p.photo ? (
          <Image key={p.photo.src} src={small(p.photo).src} alt={p.photo.alt} width={500} height={280} sizes="400px" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full place-items-center text-ocean">
            {p.tag === "Servicio" ? <IconPhone className="size-10" /> : <IconPin className="size-10" />}
          </span>
        )}
        <span className="badge absolute top-3 left-3 bg-white/95 text-ink shadow-sm">Recomendado · {p.tag}</span>
      </div>
      <div className="flex flex-1 flex-col p-5" aria-live={paused ? "polite" : "off"}>
        <h3 className="text-[19px] leading-tight">{p.title}</h3>
        <p className="mt-1 line-clamp-2 text-[15px] text-muted">{p.text}</p>
        <a href={p.href} {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="link mt-auto pt-2 self-start">
          {p.cta} <Arrow />
        </a>
        <div className="mt-3 flex items-center justify-between gap-2">
          {/* Punto pequeño, zona de toque de 24 px. */}
          <div className="-ml-0.5 flex" role="tablist" aria-label="Recomendaciones">
            {picks.map((_, n) => (
              <button
                key={n}
                type="button"
                role="tab"
                aria-selected={n === current}
                aria-label={`Recomendación ${n + 1} de ${picks.length}`}
                onClick={() => setI(n)}
                className="group/dot grid h-9 w-6 place-items-center"
              >
                <span className={`h-2 rounded-full transition-all ${n === current ? "w-5 bg-ocean" : "w-2 bg-line group-hover/dot:bg-muted"}`} />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? "Reanudar las recomendaciones" : "Pausar las recomendaciones"}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-mist transition hover:bg-line"
          >
            <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
              <path d={paused ? "M4.5 2.5v11l9-5.5z" : "M4 3h3v10H4zM9 3h3v10H9z"} />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Únete ---------- */
const JOIN = [
  { id: "trabajo", label: "Busco trabajo", title: "Encuentra trabajo para la temporada", text: "Deja tu perfil y te avisamos cuando un negocio de la isla busque a alguien como tú. Gratis.", href: "/trabajo", cta: "Apuntarme a la bolsa" },
  { id: "personal", label: "Busco personal", title: "Candidatos filtrados para tu negocio", text: "Cuéntanos qué puesto necesitas y te enviamos perfiles de gente que ya está o viene a la isla.", href: "/personal", cta: "Pedir candidatos" },
  { id: "negocio", label: "Tengo un negocio", title: "Haz que te encuentren", text: "Aparece en la guía, publica tus eventos y llega a quien está en la isla hoy.", href: "/negocio", cta: "Dar de alta mi negocio" },
];

function JoinCard() {
  const [tab, setTab] = useState(JOIN[0].id);
  const t = JOIN.find((j) => j.id === tab)!;
  return (
    <div className="flex flex-col rounded-[28px] bg-gradient-to-b from-ocean to-deep p-5 text-white md:p-6">
      <span className="grid size-11 place-items-center rounded-2xl bg-white/10">
        <IconBriefcase className="size-5" />
      </span>
      <div className="mt-4 grid grid-cols-3 gap-1 rounded-2xl bg-white/10 p-1" role="tablist" aria-label="Únete a FormenteraHub">
        {JOIN.map((j) => (
          <button
            key={j.id}
            type="button"
            role="tab"
            aria-selected={tab === j.id}
            onClick={() => setTab(j.id)}
            className={`min-h-10 rounded-xl px-1 text-[13px] leading-tight font-semibold transition-colors ${tab === j.id ? "bg-white text-ink" : "text-white/75 hover:text-white"}`}
          >
            {j.label}
          </button>
        ))}
      </div>
      <h3 className="mt-4 text-[20px] leading-tight">{t.title}</h3>
      <p className="mt-2 flex-1 text-[15px] text-white/75">{t.text}</p>
      <Link href={t.href} className="btn btn-primary mt-4 !bg-white !text-ink hover:!bg-white/90">
        {t.cta} <Arrow />
      </Link>
    </div>
  );
}

export function Dashboard({ today }: { today?: string }) {
  const now = useNow(60_000);
  const date = now
    ? now.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Madrid" })
    : today
      ? formatLongDay(today)
      : "";
  return (
    <section id="hoy" aria-labelledby="hoy-titulo" className={`${wrap} scroll-mt-24 pt-10`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="hoy-titulo" className="text-[24px]">
          Hoy en Formentera
        </h2>
        <p className="text-muted first-letter:uppercase" suppressHydrationWarning>
          {date}
        </p>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <AgendaCard today={today} />
        <RecommendedCard today={today} />
        <JoinCard />
      </div>
      <p className="mt-4 flex flex-wrap items-center gap-2 text-[15px] text-muted">
        <a href="tel:112" className="chip !border-alert-soft !bg-alert-soft font-semibold !text-alert">
          <IconPhone className="size-4" /> Urgencias: 112
        </a>
        <a href={mapsRoute("Port de La Savina, Formentera")} target="_blank" rel="noopener noreferrer" className="chip">
          Cómo llegar al puerto
        </a>
        <a href="#servicios" className="chip">
          Farmacias y taxis
        </a>
      </p>
    </section>
  );
}
