import { PHOTOS, type Photo } from "./photos";

// Las cuatro zonas de la isla. Se eligen sobre el mapa de playas y filtran su lista.
export type Zone = {
  id: "norte" | "oeste" | "sur" | "este";
  name: string;
  title: string;
  text: string;
  photo: Photo;
  /** Posición de la etiqueta en el mapa (lat, lon). */
  label: [number, number];
  beaches: readonly string[];
};

export const ZONES: readonly Zone[] = [
  {
    id: "norte",
    name: "Norte",
    title: "Ses Salines e Illetes",
    text: "El parque natural, con sus estanques de sal y la lengua de arena de Illetes. En verano el acceso en coche paga tasa.",
    photo: PHOTOS.salines,
    label: [38.775, 1.395],
    beaches: ["illetes", "cavall", "llevant", "es-pujols", "ses-canyes", "cala-en-baster"],
  },
  {
    id: "oeste",
    name: "Oeste",
    title: "Cala Saona y Barbaria",
    text: "Acantilados rojizos, la cala de arena que mira a poniente y el faro del cabo. Los mejores atardeceres de la isla.",
    photo: PHOTOS.barbariaLight,
    label: [38.714, 1.384],
    beaches: ["cala-saona"],
  },
  {
    id: "sur",
    name: "Sur",
    title: "La costa de Migjorn",
    text: "Cinco kilómetros de playa abierta al sur, con chiringuitos repartidos. Cuando sopla del norte es la más tranquila.",
    photo: PHOTOS.migjorn,
    label: [38.648, 1.47],
    beaches: ["migjorn", "es-arenals", "calo-des-mort"],
  },
  {
    id: "este",
    name: "Este",
    title: "Es Caló y La Mola",
    text: "El antiguo puerto de pescadores y la meseta alta de La Mola, con su faro y su mercado de artesanía en temporada.",
    photo: PHOTOS.esCalo,
    label: [38.7, 1.545],
    beaches: ["es-calo", "ses-platgetes"],
  },
];
