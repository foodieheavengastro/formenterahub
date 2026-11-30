// Sitios conocidos de la isla. Descripciones neutras y precios orientativos.
// Para añadir uno: copia un bloque y cambia los datos. `seasonal: true` = suele cerrar de noviembre a abril.

export const PLACE_CATEGORIES = [
  { id: "comer", name: "Comer" },
  { id: "chiringuito", name: "Chiringuitos" },
  { id: "cafe", name: "Cafés y desayunos" },
  { id: "noche", name: "Copas y música" },
] as const;

export type PlaceCategory = (typeof PLACE_CATEGORIES)[number]["id"];

export type Place = {
  id: string;
  name: string;
  category: PlaceCategory;
  kind: string;
  area: string;
  price?: 1 | 2 | 3 | 4;
  seasonal?: boolean;
  text: string;
  query: string;
};

export const AREAS = ["La Savina", "Sant Francesc", "Sant Ferran", "Es Pujols", "Illetes", "Migjorn", "Es Caló", "La Mola", "Barbaria"] as const;

export const PLACES: readonly Place[] = [
  {
    id: "juan-y-andrea",
    name: "Juan y Andrea",
    category: "chiringuito",
    kind: "Pescado y arroces",
    area: "Illetes",
    price: 4,
    seasonal: true,
    text: "Clásico a pie de playa en Illetes, conocido por el pescado del día y la langosta.",
    query: "Juan y Andrea, Formentera",
  },
  {
    id: "es-moli-de-sal",
    name: "Es Molí de Sal",
    category: "comer",
    kind: "Mediterránea",
    area: "Illetes",
    price: 4,
    seasonal: true,
    text: "Un antiguo molino de sal convertido en restaurante, frente al mar de Illetes.",
    query: "Es Molí de Sal, Formentera",
  },
  {
    id: "beso-beach",
    name: "Beso Beach",
    category: "chiringuito",
    kind: "Beach club",
    area: "Illetes",
    price: 3,
    seasonal: true,
    text: "Ambiente animado sobre la arena de Cavall d'en Borràs, sobre todo al atardecer.",
    query: "Beso Beach Formentera",
  },
  {
    id: "can-carlitos",
    name: "Can Carlitos",
    category: "comer",
    kind: "Arroces y pescado",
    area: "La Savina",
    price: 3,
    seasonal: true,
    text: "Junto al Estany des Peix, con vistas abiertas y puesta de sol.",
    query: "Can Carlitos, La Savina, Formentera",
  },
  {
    id: "fonda-pepe",
    name: "Fonda Pepe",
    category: "noche",
    kind: "Bar histórico",
    area: "Sant Ferran",
    price: 1,
    seasonal: true,
    text: "El bar de siempre de Sant Ferran, punto de encuentro de residentes y temporeros.",
    query: "Fonda Pepe, Sant Ferran, Formentera",
  },
  {
    id: "blue-bar",
    name: "Blue Bar",
    category: "chiringuito",
    kind: "Chiringuito",
    area: "Migjorn",
    price: 3,
    seasonal: true,
    text: "Mítico chiringuito azul de Migjorn, famoso por sus puestas de sol con música.",
    query: "Blue Bar Formentera",
  },
  {
    id: "sa-platgeta",
    name: "Sa Platgeta",
    category: "chiringuito",
    kind: "Arroces",
    area: "Migjorn",
    price: 3,
    seasonal: true,
    text: "Restaurante sencillo sobre la playa de Migjorn.",
    query: "Sa Platgeta, Formentera",
  },
  {
    id: "can-rafalet",
    name: "Can Rafalet",
    category: "comer",
    kind: "Pescado",
    area: "Es Caló",
    price: 3,
    text: "Sobre las rocas del puerto de Es Caló, con el agua a un paso.",
    query: "Can Rafalet, Es Caló, Formentera",
  },
  {
    id: "el-mirador",
    name: "El Mirador",
    category: "comer",
    kind: "Restaurante con vistas",
    area: "La Mola",
    price: 3,
    seasonal: true,
    text: "En la subida a La Mola, con la vista más amplia de toda la isla.",
    query: "Restaurante El Mirador, La Mola, Formentera",
  },
  {
    id: "bar-centro",
    name: "Bar Centro",
    category: "cafe",
    kind: "Cafetería",
    area: "Sant Francesc",
    price: 1,
    text: "Terraza en la plaza de Sant Francesc, buena para un café o un bocadillo.",
    query: "Bar Centro, Sant Francesc, Formentera",
  },
];

export function priceLabel(p?: number) {
  return p ? "€".repeat(p) : "";
}

/** De noviembre a abril muchos sitios de temporada cierran. */
export function isOffSeason(date: Date) {
  const m = date.getMonth();
  return m >= 10 || m <= 3;
}
