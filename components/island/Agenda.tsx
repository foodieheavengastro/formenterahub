"use client";

import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import { CONSELL_AGENDA, EVENTS, dayFromISO, formatDay, nextSession, ongoingEvents, upcomingEvents, type EventDate, type IslandEvent } from "@/lib/island/events";
import { useNow } from "./IslandProvider";
import { Arrow, SectionHead, wrap } from "./ui";

function when(days: number) {
  if (days === 0) return "Hoy";
  if (days === 1) return "Mañana";
  return `En ${days} días`;
}

/** «Hoy», «Mañana» o la fecha. Sin la hora del navegador, siempre la fecha: «hoy» podría estar desfasado. */
function sessionWhen(s: { date: EventDate; days: number }, hydrated: boolean) {
  return hydrated && s.days <= 1 ? when(s.days) : `El ${formatDay(s.date)}`;
}

/** `today` (YYYY-MM-DD, día de Madrid en el servidor): ordena la agenda antes de saber la hora del navegador.
 *  Hasta entonces las fechas salen sin «en N días», que podría estar desfasado. */
export function Agenda({ extra = [], today }: { extra?: IslandEvent[]; today?: string }) {
  const now = useNow(3_600_000);
  const ref = now ?? (today ? dayFromISO(today) : null);
  const list = upcomingEvents(ref, extra);
  // Citas de varios días ya empezadas (Mercat de Nadal, exposiciones…): van aparte para no ocupar cada día «Próximo evento».
  const ongoing = ongoingEvents(ref, extra);
  const ongoingId = useId();
  const marketsId = useId();
  const [next, ...more] = now ? list : list.map((x) => ({ ...x, days: null }));
  const rest = more.slice(0, 6);
  const markets = EVENTS.filter((e) => e.recurring);

  return (
    <section id="agenda" aria-labelledby="agenda-titulo" className="sea sea-hondo scroll-mt-20 pt-16 pb-24 text-white md:pt-24 md:pb-32">
      <div className={wrap}>
        <SectionHead
          id="agenda"
          tone="dark"
          title="Agenda de la isla"
          line="Las fiestas de cada pueblo, la Navidad y los mercados de temporada, con las fechas del programa del Consell de Formentera."
        />
        <p className="mt-3 text-[14px] text-white/60">
          Fuente:{" "}
          <a href={CONSELL_AGENDA.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
            {CONSELL_AGENDA.name}
          </a>
        </p>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <div className="grid content-start gap-5">
          {next && (
            <div className="rounded-[24px] bg-ocean p-6 md:p-8">
              <div>
                <span className="badge bg-white/15 text-white" suppressHydrationWarning>
                  {next.e.kind === "fiesta" ? "Próxima fiesta" : "Próximo evento"} · {next.days !== null ? when(next.days) : formatDay(next.e.date!)}
                </span>
                <h3 className="mt-4 text-[clamp(28px,3vw,36px)] leading-tight">{next.e.name}</h3>
                <p className="mt-2 font-semibold text-white/90">{formatDay(next.e.date!)}</p>
                {next.e.time && <p className="text-white/80">{next.e.time}</p>}
                <p className="text-white/80">{next.e.place}</p>
                <p className="mt-4 max-w-md text-[17px] text-white/90">{next.e.text}</p>
              </div>
              <ul className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {rest.map(({ e, days }) => (
                  <li key={e.id} className="rounded-2xl bg-white/10 px-4 py-3">
                    <p className="text-[15px] font-semibold">{e.name}</p>
                    <p className="text-[14px] text-white/90" suppressHydrationWarning>
                      {formatDay(e.date!)}
                      {days !== null && ` · ${when(days).toLowerCase()}`}
                    </p>
                    <p className="text-[14px] text-white/85">{e.place}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
            <div className="rounded-[24px] border border-white/15 p-5">
              <p className="font-semibold">¿Organizas algo en la isla?</p>
              <p className="mt-1 text-[15px] text-white/75">Conciertos, quedadas, mercadillos o fiestas: publícalo gratis. Lo revisamos a mano.</p>
              <Link href="/negocio/evento" className="btn btn-primary btn-sm mt-4 !bg-white !text-ink hover:!bg-white/90">
                Publicar mi evento <Arrow />
              </Link>
            </div>
          </div>

          <div className="grid content-start gap-5">
          {ongoing.length > 0 && (
            <section aria-labelledby={ongoingId} className="rounded-[24px] bg-white/[0.06] p-5">
              {/* Titular (no solo etiqueta): con lector de pantalla, al saltar de titular en titular se oye el grupo antes que sus citas. */}
              <h3 id={ongoingId} className="badge bg-white/15 !font-sans !font-semibold !tracking-normal text-white">
                Estos días
              </h3>
              <ul className="mt-3 grid gap-3">
                {ongoing.map((e) => {
                  const session = nextSession(e, ref);
                  return (
                  <li key={e.id} className="border-t border-white/10 pt-3 first:border-0 first:pt-0">
                    <h4 className="text-[18px] leading-snug">{e.name}</h4>
                    <p className="text-[14px] font-semibold text-white/85" suppressHydrationWarning>
                      Hasta el {formatDay(e.until!)} · {e.place}
                    </p>
                    <p className="mt-1 text-[14px] text-white/70">{e.text}</p>
                    {session && (
                      <p className="mt-2 rounded-xl bg-white/10 px-3 py-2 text-[14px] text-white/90" suppressHydrationWarning>
                        {sessionWhen(session, now !== null)} a las {session.time}: {session.name}
                      </p>
                    )}
                  </li>
                  );
                })}
              </ul>
            </section>
          )}
          <section aria-labelledby={marketsId}>
          <h3 id={marketsId} className="sr-only">
            Mercados
          </h3>
          <ul className="grid gap-5">
            {markets.map((m) => (
              <li key={m.id} className={`grid overflow-hidden rounded-[24px] bg-white/[0.06] ${m.photo ? "sm:grid-cols-[180px_1fr]" : ""}`}>
                {m.photo && (
                  <div className="aspect-[16/9] sm:aspect-auto sm:h-full">
                    <Image src={m.photo.src} alt={m.photo.alt} width={m.photo.width} height={m.photo.height} sizes="180px" className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="p-5">
                  <span className="badge bg-teal-soft text-teal">Mercado</span>
                  <h4 className="mt-2 text-[20px]">{m.name}</h4>
                  <p className="mt-1 text-[15px] text-white/80">{m.recurring}</p>
                  <p className="mt-2 text-[15px] text-white/70">{m.text}</p>
                </div>
              </li>
            ))}
          </ul>
          </section>
          </div>
        </div>
      </div>
    </section>
  );
}
