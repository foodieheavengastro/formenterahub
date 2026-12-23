"use client";

import { COAST_PATH, MAP, project } from "@/lib/island/coast";
import type { Beach } from "@/lib/island/beaches";
import { EXPOSURE_LABEL, type Exposure } from "@/lib/island/wind";
import { ZONES, type Zone } from "@/lib/island/zones";

export const EXPOSURE_COLOR: Record<Exposure, string> = {
  calma: "#0c5a8a",
  protegida: "#17663a",
  regular: "#8a4b00",
  expuesta: "#a8201a",
};

// Lado de la etiqueta para que no se pisen.
const LABEL_SIDE: Record<string, "l" | "r"> = {
  illetes: "r",
  cavall: "l",
  llevant: "r",
  "es-pujols": "r",
  "ses-canyes": "r",
  "cala-saona": "r",
  migjorn: "l",
  "es-arenals": "l",
  "calo-des-mort": "r",
  "es-calo": "r",
  "ses-platgetes": "l",
  "cala-en-baster": "r",
};

// En el móvil solo se rotulan estas para no saturar.
const COMPACT_LABELS = new Set(["illetes", "es-pujols", "cala-saona", "migjorn", "es-calo", "calo-des-mort"]);

// Rejilla fija de flechas: el viento se lee de un vistazo, sin animación.
const GRID = Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => [90 + c * 165 + (r % 2) * 80, 80 + r * 185])).flat();

export function IslandMap({
  beaches,
  windFrom,
  selected,
  onSelect,
  zone,
  onZone,
}: {
  beaches: { beach: Beach; exposure: Exposure }[];
  windFrom: number | null;
  selected: string | null;
  onSelect: (id: string) => void;
  zone: Zone["id"] | null;
  onZone: (id: Zone["id"] | null) => void;
}) {
  const inZone = (id: string) => !zone || ZONES.find((z) => z.id === zone)!.beaches.includes(id);
  return (
    <div className="bg-[#dcecf5]">
      <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} className="block h-auto w-full" role="group" aria-label="Mapa de Formentera con las playas coloreadas según el viento">
        {windFrom !== null && (
          <g aria-hidden="true" stroke="#0c5a8a" strokeOpacity="0.28" strokeWidth="3" strokeLinecap="round" fill="none">
            {GRID.map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${windFrom + 180})`}>
                <path d="M0 22 V-22 M-9 -11 L0 -22 L9 -11" />
              </g>
            ))}
          </g>
        )}

        <path d={COAST_PATH} fill="#ffffff" stroke="#0c5a8a" strokeOpacity="0.35" strokeWidth="2" fillRule="evenodd" />

        {ZONES.map((z) => {
          const [x, y] = project(z.label[0], z.label[1]);
          const on = zone === z.id;
          return (
            <g
              key={z.id}
              transform={`translate(${x} ${y})`}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={`Zona ${z.name}: ${z.title}`}
              onClick={() => onZone(on ? null : z.id)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onZone(on ? null : z.id)}
            >
              <text textAnchor="middle" className={`zone-label ${on ? "zone-label-on" : ""}`}>
                {z.name}
              </text>
            </g>
          );
        })}

        {beaches.map(({ beach, exposure }) => {
          const [x, y] = project(beach.lat, beach.lon);
          const side = LABEL_SIDE[beach.id] ?? "r";
          const isSel = selected === beach.id;
          return (
            <g
              key={beach.id}
              transform={`translate(${x} ${y})`}
              className="cursor-pointer transition-opacity duration-300"
              opacity={inZone(beach.id) ? 1 : 0.25}
              onClick={() => onSelect(beach.id)}
              role="button"
              tabIndex={0}
              aria-label={`${beach.name}: ${EXPOSURE_LABEL[exposure]}`}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(beach.id)}
            >
              {isSel && <circle r="22" fill="none" stroke="#0b1b2b" strokeWidth="3" />}
              <circle r="13" fill={EXPOSURE_COLOR[exposure]} stroke="#ffffff" strokeWidth="4" />
              <text
                x={side === "r" ? 24 : -24}
                y="8"
                textAnchor={side === "r" ? "start" : "end"}
                className={`map-label ${COMPACT_LABELS.has(beach.id) || isSel ? "" : "map-label-extra"}`}
              >
                {beach.name}
              </text>
            </g>
          );
        })}

        <g transform={`translate(${MAP.width - 80} 80)`} aria-hidden="true">
          <circle r="44" fill="#ffffff" stroke="#0b1b2b" strokeOpacity="0.15" />
          <text y="-18" textAnchor="middle" className="fill-ink text-[18px] font-medium">
            N
          </text>
          {windFrom !== null && <path d="M0 -26 L10 10 L0 3 L-10 10 Z" fill="#0c5a8a" transform={`translate(0 8) rotate(${windFrom + 180})`} />}
        </g>
      </svg>
    </div>
  );
}
