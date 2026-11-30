"use client";

import { useState } from "react";
import { mapsPlace } from "@/lib/island/beaches";
import { EMERGENCY_NUMBERS, FERRIES, SERVICE_GROUPS, formatPhone } from "@/lib/island/services";
import { IconPhone, IconPin, IconShip } from "./icons";
import { Arrow, SectionHead, wrap } from "./ui";

export function Services() {
  const [group, setGroup] = useState<string>("farmacias");
  const current = SERVICE_GROUPS.find((g) => g.id === group);
  const [emergency, ...others] = EMERGENCY_NUMBERS;
  const tabs = [...SERVICE_GROUPS.map((g) => ({ id: g.id, name: g.name })), { id: "ferris", name: "Ferris" }];

  return (
    <section id="servicios" aria-labelledby="servicios-titulo" className={`${wrap} scroll-mt-20 py-16 md:py-24`}>
      <SectionHead
        id="servicios"
        title="Farmacias, taxis y urgencias"
        line="Los teléfonos y direcciones que hacen falta en la isla, de fuentes oficiales. Revisados en noviembre de 2026."
      />

      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-[360px_1fr] lg:items-start">
        <div className="grid gap-3">
          <a href={`tel:${emergency.phone}`} className="card card-link block border-alert-soft bg-alert-soft p-6">
            <span className="flex items-center gap-2 text-[15px] font-semibold text-alert">
              <IconPhone className="size-5" /> Emergencias: ambulancia, bomberos y policía
            </span>
            <span className="tabular mt-2 block text-[64px] leading-none font-bold tracking-[-0.04em] text-alert">{emergency.phone}</span>
            <span className="mt-2 block text-[15px] text-[#7a1a12]">Gratis desde cualquier móvil, las 24 horas.</span>
          </a>
          {others.map((e) => (
            <a key={e.phone} href={`tel:${e.phone}`} className="card card-link flex items-center justify-between gap-3 px-5 py-4">
              <span className="font-semibold">{e.name}</span>
              <span className="tabular font-semibold text-ocean">{e.display ?? e.phone}</span>
            </a>
          ))}
        </div>

        <div className="card min-w-0 p-2 md:p-3">
          <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl bg-mist p-1" role="group" aria-label="Tipo de servicio">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setGroup(t.id)}
                aria-pressed={group === t.id}
                className={`min-h-10 shrink-0 rounded-xl px-4 text-[15px] font-semibold transition-colors ${group === t.id ? "bg-white text-ink shadow" : "text-muted hover:text-ink"}`}
              >
                {t.name}
              </button>
            ))}
          </div>

          <div className="p-3 md:p-4">
            {current ? (
              <ul className="grid gap-3 md:grid-cols-2">
                {current.items.map((s) => (
                  <li key={s.id} className="rounded-2xl border border-line p-4">
                    <h3 className="text-[18px]">{s.name}</h3>
                    {s.detail && <p className="mt-1 text-[15px]">{s.detail}</p>}
                    {s.address && (
                      <p className="mt-1 flex items-start gap-1.5 text-[15px] text-muted">
                        <IconPin className="mt-0.5 size-4 shrink-0" />
                        {s.address}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {s.phone && (
                        <a href={`tel:+34${s.phone}`} className="btn btn-ghost btn-sm">
                          <IconPhone className="size-4" /> <span className="tabular">{formatPhone(s.phone)}</span>
                        </a>
                      )}
                      {s.lat !== undefined && (
                        <a href={mapsPlace(s.name)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                          Ver en el mapa
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div>
                <p className="flex items-start gap-2">
                  <IconShip className="mt-0.5 size-5 shrink-0 text-ocean" />
                  {FERRIES.text}
                </p>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {FERRIES.companies.map((c) => (
                    <li key={c.name}>
                      <a href={c.web} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between rounded-2xl border border-line px-4 font-semibold hover:bg-mist">
                        {c.name}
                        <span className="link text-[15px]">
                          Horarios <Arrow />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                <a href={mapsPlace("Port de La Savina")} target="_blank" rel="noopener noreferrer" className="link mt-2">
                  Ver el puerto de La Savina en el mapa <Arrow />
                </a>
              </div>
            )}
            {group === "farmacias" && <p className="mt-4 text-[15px] text-muted">Las farmacias se turnan las guardias de noche: el turno del día está en la puerta de cada una.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
