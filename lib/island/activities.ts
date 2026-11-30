import { PHOTOS, type Photo } from "./photos";

// Planes y rincones de la isla. Descripciones propias; comprobar horarios y accesos cada temporada.
export const ACTIVITY_TYPES = [
  { id: "excursion", name: "Excursiones" },
  { id: "ruta", name: "Rutas a pie y en bici" },
  { id: "mirador", name: "Faros y miradores" },
  { id: "rincon", name: "Rincones poco conocidos" },
] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number]["id"];

export type Activity = {
  id: string;
  name: string;
  type: ActivityType;
  area: string;
  when: string;
  text: string;
  photo: Photo;
  query: string;
};

export const ACTIVITIES: readonly Activity[] = [
  {
    id: "espalmador",
    name: "Cruzar a s'Espalmador",
    type: "excursion",
    area: "Norte",
    when: "Mayo a octubre",
    text: "El islote privado al norte de Illetes: dunas, la playa de s'Alga y agua de piscina. Se llega en barca desde La Savina.",
    photo: PHOTOS.espalmadorDunes,
    query: "s'Espalmador, Formentera",
  },
  {
    id: "salines",
    name: "Ses Salines y los flamencos",
    type: "excursion",
    area: "Norte",
    when: "Todo el año",
    text: "Los estanques del parque natural cambian de color con la sal. En otoño y primavera paran flamencos en el Estany Pudent.",
    photo: PHOTOS.salinesAir,
    query: "Parc Natural de ses Salines, Formentera",
  },
  {
    id: "snorkel-es-calo",
    name: "Snorkel en las rocas de Es Caló",
    type: "excursion",
    area: "Es Caló",
    when: "Junio a septiembre",
    text: "Agua transparente y poca profundidad junto al antiguo puerto de pescadores. Mejor con viento del sur, cuando esta costa está en calma.",
    photo: PHOTOS.esCaloWater,
    query: "Es Caló de Sant Agustí, Formentera",
  },
  {
    id: "bici-migjorn",
    name: "En bici por las rutas verdes",
    type: "ruta",
    area: "Toda la isla",
    when: "Todo el año",
    text: "Caminos rurales señalizados que unen pueblos y playas lejos de la carretera. La isla es casi llana salvo la subida a La Mola.",
    photo: PHOTOS.illetes,
    query: "Circuits verds Formentera",
  },
  {
    id: "dunas-migjorn",
    name: "Paseo por las dunas de Migjorn",
    type: "ruta",
    area: "Migjorn",
    when: "Todo el año",
    text: "Pasarelas de madera entre sabinas y dunas protegidas hasta el mar. Al caer la tarde la luz es la mejor del día.",
    photo: PHOTOS.migjornDunes,
    query: "Platja de Migjorn, Formentera",
  },
  {
    id: "faro-mola",
    name: "Amanecer en el faro de La Mola",
    type: "mirador",
    area: "La Mola",
    when: "Todo el año",
    text: "El faro sobre el acantilado del extremo este. Es el primer sitio de la isla donde sale el sol.",
    photo: PHOTOS.molaLighthouse,
    query: "Far de la Mola, Formentera",
  },
  {
    id: "torre-gavina",
    name: "Atardecer en la torre de sa Gavina",
    type: "mirador",
    area: "Barbaria",
    when: "Todo el año",
    text: "Una torre de vigía del siglo XVIII mirando a Es Vedrà. Menos gente que en el faro de Barbaria y la misma puesta de sol.",
    photo: PHOTOS.gavina,
    query: "Torre de sa Gavina, Formentera",
  },
  {
    id: "molino-mola",
    name: "El molino viejo de La Mola",
    type: "mirador",
    area: "La Mola",
    when: "Todo el año",
    text: "Uno de los molinos de harina que quedan en la meseta, junto a la carretera del faro. Parada corta y buena foto.",
    photo: PHOTOS.windmill,
    query: "Molí Vell de la Mola, Formentera",
  },
  {
    id: "punta-prima",
    name: "Torre de Punta Prima",
    type: "rincon",
    area: "Es Pujols",
    when: "Todo el año",
    text: "Una torre de defensa sobre la roca, a un paseo de Es Pujols. Pocos la buscan y desde arriba se ve toda la bahía.",
    photo: PHOTOS.puntaPrima,
    query: "Torre de sa Punta Prima, Formentera",
  },
  {
    id: "trucadors",
    name: "La punta de Es Trucadors",
    type: "rincon",
    area: "Norte",
    when: "Todo el año",
    text: "El final de la lengua de arena de Illetes, donde casi se toca s'Espalmador. Hay que caminar, así que llega poca gente.",
    photo: PHOTOS.trucadors,
    query: "Es Trucadors, Formentera",
  },
  {
    id: "platgetes",
    name: "Ses Platgetes por la puerta de piedra",
    type: "rincon",
    area: "Es Caló",
    when: "Todo el año",
    text: "Calitas escondidas tras un muro de piedra seca junto a Es Caló. Con viento del sur son de lo más tranquilo de la isla.",
    photo: PHOTOS.platgetes,
    query: "Ses Platgetes, Formentera",
  },
  {
    id: "llevant",
    name: "Llevant fuera de temporada",
    type: "rincon",
    area: "Norte",
    when: "Octubre a mayo",
    text: "La cara este de Illetes, kilómetros de arena casi vacíos en cuanto acaba el verano. Ideal para caminar.",
    photo: PHOTOS.llevant,
    query: "Platja de Llevant, Formentera",
  },
];
