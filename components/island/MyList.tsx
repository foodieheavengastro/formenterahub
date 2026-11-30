"use client";

import { useState } from "react";
import { ACTIVITIES } from "@/lib/island/activities";
import { BEACHES, mapsPlace, mapsSearch } from "@/lib/island/beaches";
import { PLACES } from "@/lib/island/places";
import { useIsland } from "./IslandProvider";
import { Arrow, HeartButton } from "./ui";

export function MyList() {
  const { favorites } = useIsland();
  const [shared, setShared] = useState(false);

  const items = favorites
    .map((key) => {
      const [kind, id] = key.split(":");
      if (kind === "playa") {
        const b = BEACHES.find((x) => x.id === id);
        return b && { key, kind: "Playa", name: b.name, sub: b.area, href: mapsPlace(b.name) };
      }
      if (kind === "plan") {
        const a = ACTIVITIES.find((x) => x.id === id);
        return a && { key, kind: "Plan", name: a.name, sub: a.area, href: mapsSearch(a.query) };
      }
      const p = PLACES.find((x) => x.id === id);
      return p && { key, kind: p.kind, name: p.name, sub: p.area, href: mapsSearch(p.query) };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  async function share() {
    const text = `Mi lista de Formentera:\n${items.map((i) => `· ${i.name} (${i.sub})`).join("\n")}\n\nHecha con formenterahub.vercel.app`;
    try {
      if (navigator.share) await navigator.share({ title: "Mi lista de Formentera", text });
      else {
        await navigator.clipboard.writeText(text);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch {}
  }

  return (
    <div id="lista" className="card mt-10 scroll-mt-24 p-5 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[22px]">Mi lista de playas y sitios</h3>
          <p className="text-[15px] text-muted">Lo que guardas con el corazón se queda en tu móvil, sin cuenta.</p>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={share} className="btn btn-primary btn-sm">
            {shared ? "Lista copiada" : `Compartir mi lista (${items.length})`}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-mist px-4 py-5 text-center text-muted">Toca el corazón de una playa, un plan o un sitio y aparecerá aquí.</p>
      ) : (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => (
            <li key={i.key} className="flex items-center gap-3 rounded-2xl bg-mist p-3 pl-4">
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-muted">
                  {i.kind} · {i.sub}
                </p>
                <a href={i.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 truncate font-semibold hover:text-ocean">
                  {i.name} <Arrow />
                </a>
              </div>
              <HeartButton id={i.key} label={i.name} floating />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
