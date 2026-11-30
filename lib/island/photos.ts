// Fotografías de Formentera de Wikimedia Commons (licencias CC y dominio público).
// Son provisionales: el objetivo es sustituirlas por fotos propias. Créditos completos en /creditos.

export type Photo = {
  src: string;
  width: number;
  height: number;
  alt: string;
  by: string;
  licence: string;
  licenceUrl: string;
  page: string;
};

const p = (file: string, width: number, height: number, alt: string, by: string, licence: string, licenceUrl: string, page: string): Photo => ({
  src: `/img/${file}`,
  width,
  height,
  alt,
  by,
  licence,
  licenceUrl,
  page,
});

const BYSA = (v: string) => `https://creativecommons.org/licenses/by-sa/${v}`;
const BY = (v: string) => `https://creativecommons.org/licenses/by/${v}`;
const C = "https://commons.wikimedia.org/wiki/File:";

export const PHOTOS = {
  island: p("photo-f124923756-2400.webp", 2400, 1600, "Formentera vista desde el avión: la isla entera sobre el mar azul", "Werner Wilmes", "CC BY 2.0", BY("2.0"), `${C}Formentera_-_52472630444.jpg`),
  barbariaSunset: p("photo-f104761038.webp", 1280, 962, "Puesta de sol sobre el acantilado y el faro del Cap de Barbaria", "Beni Marull", "CC BY-SA 4.0", BYSA("4.0"), `${C}Cap_de_Barbaria,_Formentera_06.jpg`),
  illetes: p("photo-f147948326.webp", 1280, 853, "Una bicicleta apoyada en un poste en la arena de Ses Illetes", "Ana Ulin", "CC BY-SA 2.0", BYSA("2.0"), `${C}Fahrrad_am_Strand_von_Platja_de_ses_Illetes,_Formentera.jpg`),
  esPujols: p("photo-f28687223.webp", 1280, 962, "La playa de Es Pujols con bañistas y agua turquesa", "Ireireire", "CC BY-SA 3.0", BYSA("3.0"), `${C}Es_Pujols_-_Formentera_2013-09-29_11-44.jpg`),
  calaSaona: p("photo-f49126616.webp", 1280, 719, "La arena de Cala Saona entre rocas rojizas", "Formesar", "CC BY-SA 4.0", BYSA("4.0"), `${C}Playa_de_Cala_Saona,_invierno.jpg`),
  caloDesMort: p("photo-f112908808-960.webp", 960, 640, "Varaderos de madera sobre la roca junto al agua clara de una cala", "Los Paseos from Earth", "CC BY-SA 2.0", BYSA("2.0"), `${C}We_Built_Our_Forts_(35345157391).jpg`),
  salines: p("photo-f40108628.webp", 1280, 723, "Los estanques de Ses Salines con pinos al fondo", "Rgcardona", "CC BY-SA 3.0", BYSA("3.0"), `${C}Ses_Salines_de_Formentera.JPG`),
  barbariaLight: p("photo-f77438263.webp", 1280, 955, "El faro blanco del Cap de Barbaria sobre el campo seco", "Ciprianim", "CC BY-SA 4.0", BYSA("4.0"), `${C}Faro_di_Cap_de_Barbaria.jpg`),
  migjorn: p("photo-f48607068.webp", 1280, 719, "Atardecer sobre la costa de Migjorn, con el cabo de Barbaria al fondo", "Joan Ribas Ferrer", "CC BY-SA 4.0", BYSA("4.0"), `${C}Cap_de_Barbaria_des_de_Migjorn.jpg`),
  esCalo: p("photo-f112679220-960.webp", 960, 722, "Es Caló desde lo alto de La Mola: casas blancas, pinos y la costa", "Einhornzüchter", "CC BY-SA 4.0", BYSA("4.0"), `${C}Es_Cal%C3%B3_de_Sant_Agust%C3%AD,_Formentera,_im_Oktober_2021.jpg`),
  turquoise: p("photo-f132543500.webp", 1280, 962, "Agua transparente y barcos fondeados frente a una playa de arena blanca", "Mithrandir2010", "Dominio público", "https://creativecommons.org/publicdomain/mark/1.0/", `${C}Formentera%27s_beach.JPG`),
  boardwalk: p("photo-f82647903.webp", 1280, 771, "Pasarela de madera entre dunas hacia el mar", "Diego Astrada", "CC BY-SA 3.0", BYSA("3.0"), `${C}Boardwalk_on_Formentera_(79840683).jpg`),
  cliffs: p("photo-f7315970.webp", 1280, 853, "Costa de roca rojiza con varaderos y agua turquesa", "Coniferous", "CC BY 3.0", BY("3.0"), `${C}Formentera_cliffs.jpg`),
  church: p("photo-f91063914.webp", 1280, 877, "La iglesia de Sant Francesc Xavier, de piedra y con cúpulas", "Joanbanjo", "CC BY-SA 4.0", BYSA("4.0"), `${C}San_Javier,_esgl%C3%A9sia_de_sant_Francesc_Xavier_per_darrere.jpg`),
  summer: p("photo-f4855679.webp", 1280, 719, "Sombrillas y bañistas en una playa de Formentera con Ibiza al fondo", "Shyha", "CC BY 3.0", BY("3.0"), `${C}Formentera_mj2.JPG`),
  port: p("photo-f147948375.webp", 1280, 853, "Una barca amarrada en el puerto de La Savina", "Ana Ulin", "CC BY-SA 2.0", BYSA("2.0"), `${C}Boot_im_Hafen_von_La_Savina,_Formentera.jpg`),
  espalmadorDunes: p("photo-f104758458-960.webp", 960, 720, "Dunas y arena blanca de s'Espalmador con el mar turquesa a los lados", "Beni Marull", "CC BY-SA 4.0", BYSA("4.0"), `${C}Dunas_de_Espalmador,_Formentera.jpg`),
  espalmadorBay: p("photo-f7315991-960.webp", 960, 640, "La playa de s'Alga en s'Espalmador, con barcos fondeados en agua clara", "Coniferous", "CC BY 3.0", BY("3.0"), `${C}S%27espalmador.jpg`),
  llevant: p("photo-f11324730-960.webp", 960, 720, "La playa de Llevant, larga y abierta, con veleros al fondo", "Zavijavah", "CC BY-SA 3.0", BYSA("3.0"), `${C}Platja_de_Llevant2373.jpg`),
  trucadors: p("photo-f11324753-960.webp", 960, 720, "Montones de piedras en Es Trucadors frente a la playa de Llevant", "Zavijavah", "CC BY-SA 3.0", BYSA("3.0"), `${C}Trocador_e_Platja_de_LLevant2384.jpg`),
  puntaPrima: p("photo-f27957969-960.webp", 960, 720, "La torre de defensa de Punta Prima sobre la roca", "JanManu", "CC BY-SA 3.0", BYSA("3.0"), `${C}Torre_de_sa_Punta_Prima.JPG`),
  platgetes: p("photo-f32986854-960.webp", 960, 720, "Una puerta de madera en un muro de piedra seca que da al mar en Ses Platgetes", "Vriullop", "CC BY-SA 3.0", BYSA("3.0"), `${C}Ses_Platgetes_9.JPG`),
  esCaloWater: p("photo-f3265429-960.webp", 960, 720, "Agua transparente entre rocas en la costa de Es Caló", "Piratazh", "CC BY-SA 3.0", BYSA("3.0"), `${C}EsCalo.jpg`),
  molaLighthouse: p("photo-f94315652-960.webp", 960, 1091, "El faro de La Mola, blanco, con un ancla delante", "Montserrat Boix", "CC BY-SA 4.0", BYSA("4.0"), `${C}Far_de_la_Mola_2020.jpg`),
  gavina: p("photo-f22284400-960.webp", 960, 720, "La torre de sa Gavina entre la vegetación, con Es Vedrà al fondo", "Jordi Daniel Riera Ferrer", "CC BY-SA 3.0", BYSA("3.0"), `${C}Torre_de_la_Gavina.JPG`),
  molaMarket: p("photo-f3111175-960.webp", 960, 720, "Puestos y música en el mercado de artesanía de El Pilar de la Mola", "Samu from Alpedrete", "CC BY 2.0", BY("2.0"), `${C}Hippy_market_at_Pilar_de_la_Mola,_Formentera.jpg`),
  windmill: p("photo-f4746290-960.webp", 960, 1280, "Un molino de viento blanco de La Mola contra el cielo azul", "Samu from Alpedrete", "CC BY 2.0", BY("2.0"), `${C}Windmill_at_Formentera_P1020090_(545824148).jpg`),
  migjornDunes: p("photo-f2444770-960.webp", 960, 720, "Pasarela de madera entre las dunas de Migjorn", "Eduard Maluquer", "CC BY-SA 2.0", BYSA("2.0"), `${C}Dunes_de_Migjorn.jpg`),
  salinesAir: p("photo-f104759967-960.webp", 960, 720, "Ses Salines desde el aire: estanques rosados, pinos y el Estany Pudent", "Beni Marull", "CC BY-SA 4.0", BYSA("4.0"), `${C}Casa_de_sa_Maquina,_salinas_de_Formentera.jpg`),
  paella: p("photo-f12200805-960.webp", 960, 720, "Un plato de paella con gambas y mejillones", "diluvi.com Anna i Adria", "CC BY 2.0", BY("2.0"), `${C}Plato_de_paella_-_diluvi.jpg`),
  illetesBoats: p("photo-f19949987-960.webp", 960, 720, "Agua turquesa y barcos fondeados frente a Ses Illetes", "Kelly.ibiza", "CC BY-SA 3.0", BYSA("3.0"), `${C}Formentera_illetes_2.JPG`),
  eastShore: p("photo-f19949988-960.webp", 960, 720, "Olas suaves en una playa de arena blanca con Ibiza al fondo", "Kelly.ibiza", "CC BY-SA 3.0", BYSA("3.0"), `${C}Formentera_este.JPG`),
  calaSaonaAir: p("photo-f82647907-960.webp", 960, 722, "Cala Saona desde arriba, con el agua turquesa entre los acantilados", "Diego Astrada", "CC BY-SA 3.0", BYSA("3.0"), `${C}Cala_Saona,_Formentera_(79840691).jpg`),
} satisfies Record<string, Photo>;

/** Versión de 500 px para miniaturas y la pared de fotos. */
export function small(photo: Photo): Photo {
  return { ...photo, src: photo.src.replace(/(-960)?.webp$/, "-500.webp"), width: 500, height: Math.round((500 * photo.height) / photo.width) };
}

/** Fotos de playa por id de lib/island/beaches.ts. Solo las que muestran esa playa. */
export const BEACH_PHOTOS: Partial<Record<string, Photo>> = {
  illetes: PHOTOS.illetesBoats,
  llevant: PHOTOS.llevant,
  "es-pujols": PHOTOS.esPujols,
  "cala-saona": PHOTOS.calaSaona,
  migjorn: PHOTOS.migjornDunes,
  "calo-des-mort": PHOTOS.caloDesMort,
  "es-calo": PHOTOS.esCaloWater,
  "ses-platgetes": PHOTOS.platgetes,
};
