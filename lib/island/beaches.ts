// Playas. `faces` = hacia dónde mira el mar desde la arena (grados, 0 = norte).
// Coordenadas y orientación revisadas sobre la costa de OpenStreetMap.

export type Beach = {
  id: string;
  name: string;
  area: string;
  lat: number;
  lon: number;
  faces: readonly number[];
  sand: "arena" | "roca" | "mixta";
  sunset: boolean;
  text: string;
  /** Consejo opcional cuando sopla de una dirección concreta (id de DIRECTIONS). */
  tips?: Partial<Record<string, string>>;
};

export const BEACHES: readonly Beach[] = [
  {
    id: "illetes",
    name: "Ses Illetes",
    area: "Norte",
    lat: 38.7597,
    lon: 1.4359,
    faces: [270, 90],
    sand: "arena",
    sunset: true,
    text: "La lengua de arena del parque natural: una orilla mira a poniente y la otra a levante, así que casi siempre hay un lado en calma.",
    tips: {
      E: "Quédate en la orilla oeste.",
      SE: "Quédate en la orilla oeste.",
      O: "Cruza a la orilla este.",
      NO: "Cruza a la orilla este.",
      SO: "Cruza a la orilla este.",
      N: "Con norte entra por la punta: ninguna orilla queda del todo resguardada.",
    },
  },
  {
    id: "cavall",
    name: "Cavall d'en Borràs",
    area: "Norte",
    lat: 38.7465,
    lon: 1.4262,
    faces: [280],
    sand: "arena",
    sunset: true,
    text: "Arena blanca mirando a Ibiza y Es Vedrà. Uno de los mejores sitios para ver caer el sol.",
  },
  {
    id: "llevant",
    name: "Platja de Llevant",
    area: "Norte",
    lat: 38.7446,
    lon: 1.4468,
    faces: [75],
    sand: "arena",
    sunset: false,
    text: "La cara este de la península de Es Trucadors: larga, abierta y más tranquila que Illetes.",
  },
  {
    id: "es-pujols",
    name: "Es Pujols",
    area: "Es Pujols",
    lat: 38.724,
    lon: 1.4583,
    faces: [35],
    sand: "arena",
    sunset: false,
    text: "La playa del pueblo, con todo a mano: restaurantes, tiendas y paseo marítimo.",
  },
  {
    id: "ses-canyes",
    name: "Ses Canyes",
    area: "Es Pujols",
    lat: 38.7304,
    lon: 1.45,
    faces: [45],
    sand: "mixta",
    sunset: false,
    text: "Calitas entre dunas y rocas al norte de Es Pujols, camino de Illetes.",
  },
  {
    id: "cala-saona",
    name: "Cala Saona",
    area: "Cala Saona",
    lat: 38.6931,
    lon: 1.3885,
    faces: [265],
    sand: "arena",
    sunset: true,
    text: "Cala de arena entre acantilados rojizos, mirando al oeste. Atardeceres de postal.",
  },
  {
    id: "migjorn",
    name: "Migjorn",
    area: "Migjorn",
    lat: 38.6851,
    lon: 1.4537,
    faces: [170],
    sand: "arena",
    sunset: false,
    text: "Cinco kilómetros de costa sur con chiringuitos repartidos. Si sopla del norte, la isla la resguarda.",
  },
  {
    id: "es-arenals",
    name: "Es Arenals",
    area: "Migjorn",
    lat: 38.6667,
    lon: 1.5087,
    faces: [185],
    sand: "arena",
    sunset: false,
    text: "El extremo este de Migjorn, bajo La Mola: dunas, agua clara y menos gente.",
  },
  {
    id: "calo-des-mort",
    name: "Caló des Mort",
    area: "Migjorn",
    lat: 38.6576,
    lon: 1.5198,
    faces: [215],
    sand: "mixta",
    sunset: false,
    text: "Una cala diminuta entre rocas y casetas de pescadores. Muy resguardada salvo con viento del sur.",
  },
  {
    id: "es-calo",
    name: "Es Caló",
    area: "Es Caló",
    lat: 38.678,
    lon: 1.5178,
    faces: [0],
    sand: "roca",
    sunset: false,
    text: "El antiguo puerto de pescadores, con agua turquesa entre rocas. Ideal con viento del sur.",
  },
  {
    id: "ses-platgetes",
    name: "Ses Platgetes",
    area: "Es Caló",
    lat: 38.682,
    lon: 1.5076,
    faces: [355],
    sand: "arena",
    sunset: false,
    text: "Pequeñas calas de arena junto a Es Caló, con una pasarela entre pinos.",
  },
  {
    id: "cala-en-baster",
    name: "Cala en Baster",
    area: "Sant Ferran",
    lat: 38.703,
    lon: 1.4781,
    faces: [10],
    sand: "roca",
    sunset: false,
    text: "Costa rocosa al norte de Sant Ferran, con cuevas y agua muy limpia. Distinta al resto.",
  },
];

/** Dónde ver el atardecer: playas que miran al oeste más el faro de Barbaria. */
export const SUNSET_SPOTS = [
  { name: "Cap de Barbaria", query: "Far des Cap de Barbaria, Formentera" },
  { name: "Cala Saona", query: "Cala Saona, Formentera" },
  { name: "Cavall d'en Borràs", query: "Platja de Cavall d'en Borràs, Formentera" },
  { name: "Ses Illetes", query: "Platja de ses Illetes, Formentera" },
];

export function mapsSearch(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Ruta en Google Maps hasta un sitio buscado por su nombre. */
export function mapsRoute(query: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}

/** Busca un sitio público por su nombre (sin coordenadas). */
export function mapsPlace(name: string) {
  return mapsSearch(`${name}, Formentera`);
}
