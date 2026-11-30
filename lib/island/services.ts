// Servicios prácticos. Fuentes públicas: listado oficial de farmacias del Govern (caib.es),
// guías públicas y OpenStreetMap. Revisar cada mayo.

export type Service = {
  id: string;
  name: string;
  detail?: string;
  address?: string;
  phone?: string;
  web?: string;
  lat?: number;
  lon?: number;
};

export const EMERGENCY_NUMBERS = [
  { name: "Emergencias", phone: "112", detail: "Ambulancia, bomberos y policía" },
  { name: "Guardia Civil", phone: "062" },
  { name: "Salvamento Marítimo", phone: "900202202", display: "900 202 202" },
];

export const SERVICE_GROUPS: { id: string; name: string; items: Service[] }[] = [
  {
    id: "salud",
    name: "Salud",
    items: [
      {
        id: "hospital",
        name: "Hospital de Formentera",
        detail: "Urgencias 24 horas. El centro de salud está en el mismo recinto.",
        address: "Venda des Brolls, s/n, Sant Francesc",
        phone: "971321212",
        lat: 38.7074,
        lon: 1.43491,
      },
    ],
  },
  {
    id: "farmacias",
    name: "Farmacias",
    items: [
      { id: "f-sant-francesc", name: "Farmacia Sant Francesc", address: "C/ de Santa Maria, Sant Francesc", phone: "971322419", lat: 38.70698, lon: 1.42989 },
      { id: "f-sant-ferran", name: "Farmacia Sant Ferran", address: "Av. de Joan Castelló Guasch, 21, Sant Ferran", phone: "971328004", lat: 38.70711, lon: 1.45573 },
      { id: "f-es-pujols", name: "Farmacia Es Pujols", address: "Av. Miramar, Es Pujols", phone: "971328663", lat: 38.7217, lon: 1.4588 },
      { id: "f-es-calo", name: "Farmacia Es Caló", address: "C/ de Francesc Aragó, Es Caló", phone: "971327398", lat: 38.67647, lon: 1.51723 },
    ],
  },
  {
    id: "taxis",
    name: "Taxis",
    items: [
      {
        id: "radio-taxi",
        name: "Radio Taxi Formentera",
        detail: "Para pedir un taxi desde cualquier punto. Pregunta el precio antes de subir.",
        phone: "971322342",
      },
    ],
  },
  {
    id: "gasolina",
    name: "Gasolineras",
    items: [
      { id: "g-sant-ferran", name: "Gasolinera Repsol", detail: "Carretera entre Sant Francesc y Sant Ferran.", lat: 38.70856, lon: 1.4454 },
      { id: "g-la-savina", name: "Gasolinera Cepsa", detail: "Carretera entre La Savina y Sant Francesc.", lat: 38.72292, lon: 1.422 },
    ],
  },
  {
    id: "estancos",
    name: "Estancos",
    items: [
      { id: "e-sant-francesc", name: "Estanco de Sant Francesc", address: "C/ d'Isidor Macabich, 16, Sant Francesc", phone: "971322024", lat: 38.70459, lon: 1.42809 },
      { id: "e-sant-ferran", name: "Estanco de Sant Ferran", address: "Av. de Joan Castelló Guasch, 63, Sant Ferran", phone: "971328077", lat: 38.70594, lon: 1.45828 },
    ],
  },
];

export const FERRIES = {
  text: "El ferry rápido desde Ibiza tarda de 30 a 40 minutos; el que lleva coches, alrededor de una hora. En Formentera todos llegan al puerto de La Savina.",
  port: { name: "Puerto de La Savina", lat: 38.73457, lon: 1.41768 },
  companies: [
    { name: "Formentera Lines", web: "https://www.formenteralines.com/horarios" },
    { name: "Trasmapi", web: "https://www.trasmapi.com/horarios" },
    { name: "Baleària", web: "https://www.balearia.com/es/rutas-horarios/ferry-ibiza-formentera" },
    { name: "Aquabus", web: "https://www.aquabusferryboats.com" },
  ],
};

export function formatPhone(p: string) {
  return p.length === 9 ? `${p.slice(0, 3)} ${p.slice(3, 6)} ${p.slice(6)}` : p;
}
