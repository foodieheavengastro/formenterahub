// Empresas que contratan para la temporada. Solo canales que cada empresa publica en su propia web.
// Nada de contactos personales. Revisar cada enero.

export type EmployerType = "hotel" | "restaurante" | "tienda";

export type Employer = {
  id: string;
  name: string;
  type: EmployerType;
  group?: string;
  email?: string;
  form?: string;
  portal?: string;
};

export const EMPLOYER_TYPES: { id: EmployerType; name: string }[] = [
  { id: "hotel", name: "Hoteles" },
  { id: "restaurante", name: "Restaurantes y bares" },
  { id: "tienda", name: "Tiendas y súper" },
];

export const EMPLOYERS: readonly Employer[] = [
  { id: "dunas", name: "Dunas de Formentera", type: "hotel", group: "Grupo Marugal", portal: "https://marugal.com/talento/" },
  { id: "gecko", name: "Gecko Hotel & Beach Club", type: "hotel", group: "Grupo Marugal", form: "https://geckobeachclub.com/unete-al-equipo/" },
  { id: "paya", name: "Blanco Hotel y Portu Saler", type: "hotel", group: "Paya Hotels", email: "rrhh@payahotels.com" },
  { id: "five-flowers", name: "Five Flowers Hotel & Spa", type: "hotel", form: "https://fiveflowershotel.com/es/empleo/" },
  { id: "cala-saona", name: "Hotel Cala Saona", type: "hotel", form: "https://www.hotelcalasaona.com/trabaja-con-nosotros" },
  { id: "riu", name: "Riu La Mola", type: "hotel", group: "RIU Hotels", portal: "https://jobs.riu.com/" },
  { id: "insotel", name: "Insotel Club Maryland", type: "hotel", group: "Insotel", email: "recursoshumanos@insotel.com" },
  { id: "sabatic", name: "Sabàtic Formentera", type: "hotel", group: "Marriott", portal: "https://careers.marriott.com/" },
  { id: "teranka", name: "Hotel Teranka", type: "hotel", email: "info@teranka.com" },
];

export const JOB_LINKS = [
  { name: "Ofertas en InfoJobs", web: "https://www.infojobs.net/ofertas-trabajo/formentera" },
  { name: "Formentera Impulsa (feria de empleo)", web: "https://formenteraimpulsa.cat/" },
];

export type Applicant = Partial<Record<"name" | "experience" | "languages" | "from" | "to" | "phone", string>>;

const ROLES: Record<EmployerType, string> = {
  hotel: "recepción, pisos, cocina, sala o mantenimiento",
  restaurante: "sala, barra o cocina",
  tienda: "caja, reposición o atención al público",
};

/** A partir de septiembre se busca trabajo para la temporada del año siguiente. */
export function nextSeason(now: Date) {
  return now.getMonth() >= 8 ? now.getFullYear() + 1 : now.getFullYear();
}

export function buildApplication(a: Applicant, e: Pick<Employer, "name" | "type">, season: number | string) {
  const v = (x: string | undefined, hole: string) => (x && x.trim() ? x.trim() : `[${hole}]`);
  const name = v(a.name, "tu nombre");
  const subject = `Candidatura temporada ${season} – ${name}`;
  const body = [
    `Hola, equipo de ${e.name}:`,
    "",
    `Me llamo ${name} y me encantaría trabajar con vosotros la temporada ${season} en Formentera. Me interesan puestos de ${ROLES[e.type]}, y me adapto a lo que necesitéis.`,
    "",
    `Tengo experiencia en ${v(a.experience, "tu experiencia")} y estoy disponible de ${v(a.from, "fecha")} a ${v(a.to, "fecha")}. Hablo ${v(a.languages, "idiomas")}.`,
    "",
    "Os adjunto mi CV. Si necesitáis a alguien, estaré encantado/a de hablar cuando os venga bien.",
    "",
    "Muchas gracias,",
    name,
    v(a.phone, "tu teléfono"),
  ].join("\n");
  return { subject, body };
}

export function mailtoHref(email: string, subject: string, body: string) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
}
