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
    // Abre en invierno, comprobado el 17-12-2026: Maps da de viernes a domingo de 12:00 a 18:00 y su Instagram
    // (@bluebarformentera, 2-12-2026) anuncia que en diciembre abre más días. Volver a mirarlo en enero.
    id: "blue-bar",
    name: "Blue Bar",
    category: "chiringuito",
    kind: "Chiringuito",
    area: "Migjorn",
    price: 3,
    text: "Mítico chiringuito azul de Migjorn, famoso por sus puestas de sol con música. En invierno abre sobre todo de viernes a domingo, hasta el atardecer.",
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
    // De temporada, corregido el 17-12-2026: la de 2026 empezó el 25 de marzo (Formentera Ràdio) y en su web hablan de
    // 8 meses al año. Maps sigue dando horario en diciembre, pero no hay ninguna fuente que diga que abre en invierno.
    id: "can-rafalet",
    name: "Can Rafalet",
    category: "comer",
    kind: "Pescado",
    area: "Es Caló",
    price: 3,
    seasonal: true,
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

  // Abiertos en invierno, comprobado el 30-11-2026 con dos fuentes: horario de esta semana en Google Maps
  // y la lista de sitios abiertos en invierno de Formotor (formotor.com/blog/restaurantes-abiertos-formentera-invierno)
  // o de PIME Formentera (pimef.es/bares-y-restaurantes-en-invierno). Algunos cierran un día a la semana: mejor llamar.
  {
    id: "bon-temps",
    name: "Bon Temps",
    category: "cafe",
    kind: "Cafetería y pizzería",
    area: "Sant Francesc",
    text: "En la calle Santa Maria de Sant Francesc. Abre desde primera hora para desayunos y sigue hasta la noche.",
    query: "Bon Temps, Sant Francesc, Formentera",
  },
  {
    id: "es-raco-des-pa",
    name: "Es Racó d'es Pa",
    category: "cafe",
    kind: "Desayunos y mediodía",
    area: "Sant Francesc",
    text: "En la calle Sant Joan de Sant Francesc. Abre temprano y cierra a media tarde.",
    query: "Es Racó d'es Pa, Sant Francesc, Formentera",
  },
  {
    id: "el-gioviale",
    name: "El Gioviale",
    category: "comer",
    kind: "Italiana",
    area: "Sant Francesc",
    text: "Cocina italiana en la calle Santa Maria de Sant Francesc. En invierno abre sobre todo a mediodía.",
    query: "El Gioviale, Sant Francesc, Formentera",
  },
  {
    id: "indiscret",
    name: "Indiscret",
    category: "comer",
    kind: "Cocina española",
    area: "Sant Francesc",
    text: "En la calle Jaume I, a un paso de la plaza de Sant Francesc. Desayunos y comidas; cenas de jueves a sábado.",
    query: "Indiscret, Sant Francesc, Formentera",
  },

  // Fuera de Sant Francesc, comprobado el 01-12-2026: horario de esta semana en Google Maps (Firecrawl) más una segunda fuente.
  {
    // Segunda fuente: Turismo de Formentera la incluye en su lista de restaurantes abiertos todo el año.
    id: "can-forn",
    name: "Can Forn",
    category: "comer",
    kind: "Cocina tradicional de Formentera",
    area: "Sant Ferran",
    text: "En la calle Major de Sant Ferran, con platos de siempre de la isla. En invierno, mediodía y cenas; cierra los domingos.",
    query: "Restaurante Can Forn, Sant Ferran, Formentera",
  },
  {
    // Segunda fuente: su web (escupina.com) da el mismo horario que Maps: todos los días de 13:00 a 22:30, cierra los miércoles.
    id: "es-cupina",
    name: "Es Cupinà",
    category: "comer",
    kind: "Mediterránea",
    area: "Migjorn",
    text: "Frente al mar, en la punta este de la playa de Migjorn, con terraza y vistas. Cierra los miércoles.",
    query: "Es Cupinà, Formentera",
  },
  {
    // Comprobado el 04-12-2026: Maps da de lunes a sábado de 7:00 a 20:30 (cierra el domingo) y su Instagram
    // (@cafe28formentera_) dice «Abierto todo el año», con publicaciones del 1 de diciembre de 2026.
    id: "cafe-formentera-28",
    name: "Cafè de Formentera 28",
    category: "cafe",
    kind: "Desayunos y menú del día",
    area: "Es Pujols",
    text: "En la avenida Miramar de Es Pujols. Desayunos, menú del día y tapas; cierra los domingos.",
    query: "Cafè de Formentera 28, Es Pujols, Formentera",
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

/** De noviembre a marzo el horario de Google de un sitio de temporada no es de fiar: muchos dejan puesto el de verano.
 *  En abril empiezan a abrir y vuelve a contar. */
export function isWinterClosure(date: Date) {
  const m = date.getMonth();
  return m >= 10 || m <= 2;
}
