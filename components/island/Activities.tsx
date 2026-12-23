"use client";

import Image from "next/image";
import { useState } from "react";
import { ACTIVITIES, ACTIVITY_TYPES, type ActivityType } from "@/lib/island/activities";
import { mapsSearch } from "@/lib/island/beaches";
import { Arrow, Filter, HeartButton, SectionHead, wrap } from "./ui";

export function Activities() {
  const [type, setType] = useState<ActivityType | "todo">("todo");
  const list = ACTIVITIES.filter((a) => type === "todo" || a.type === type);

  return (
    <section id="planes" aria-labelledby="planes-titulo" className={`${wrap} scroll-mt-20 pt-28 pb-52 md:pt-24 md:pb-80`}>
      <SectionHead
        id="planes"
        title="Planes y rincones de la isla"
        line="Excursiones, rutas, faros y calas que no salen en todas las guías. Guarda los que te gusten."
      />

      <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Tipo de plan">
        <Filter active={type === "todo"} onClick={() => setType("todo")}>
          Todo
        </Filter>
        {ACTIVITY_TYPES.map((t) => (
          <Filter key={t.id} active={type === t.id} onClick={() => setType(t.id)}>
            {t.name}
          </Filter>
        ))}
      </div>

      <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => (
          <li key={a.id} className="card card-link group relative flex flex-col overflow-hidden">
            <div className="photo relative aspect-[4/3]">
              <Image src={a.photo.src} alt={a.photo.alt} width={a.photo.width} height={a.photo.height} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
              <span className="badge absolute top-3 left-3 bg-white/95 text-ink shadow-sm">{ACTIVITY_TYPES.find((t) => t.id === a.type)?.name}</span>
              <span className="absolute top-2 right-2">
                <HeartButton id={`plan:${a.id}`} label={a.name} floating />
              </span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className="text-[14px] font-medium text-muted">
                {a.area} · {a.when}
              </p>
              <h3 className="mt-1 text-[20px] leading-tight">{a.name}</h3>
              <p className="mt-2 text-[15px] text-muted">{a.text}</p>
              <a href={mapsSearch(a.query)} target="_blank" rel="noopener noreferrer" className="link mt-auto pt-2 text-[15px]">
                Ver en el mapa <Arrow />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
