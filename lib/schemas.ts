import { z } from "zod";
import { normalizePhone } from "./phone";

export const JOB_ROLES = [
  "Camarero/a", "Barra", "Cocinero/a", "Ayudante de cocina", "Friegaplatos", "Recepción",
  "Limpieza", "Dependiente/a", "Socorrista", "Mantenimiento", "Monitor/a de actividades", "Otro",
] as const;
export const LANGUAGES = ["Castellano", "Catalán", "Inglés", "Italiano", "Alemán", "Francés", "Otro"] as const;
export const BUSINESS_TYPES = [
  "Restaurante", "Chiringuito", "Bar/Café", "Hotel/Alojamiento", "Actividad/Excursión",
  "Alquiler (motos, coches, barcos)", "Tienda", "Servicios", "Otro",
] as const;
export const LEAD_INTERESTS = [
  "Aparecer en el mapa", "Ficha destacada", "Publicidad en Instagram/TikTok", "Publicar ofertas de empleo", "Otro",
] as const;
export const HOUSING_OPTIONS = ["tengo", "no_tengo", "busco"] as const;

const text = (min: number, max: number, label: string) =>
  z.string().trim().min(min, `Escribe ${label}`).max(max, `Máximo ${max} caracteres`);
const optionalText = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`).default("");
const email = z.email("Escribe un email válido");
const phone = z
  .string()
  .transform((v) => normalizePhone(v) ?? "")
  .refine((v) => v !== "", "Escribe un teléfono válido. Si no es español, añade el prefijo (+39, +44…)");
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Elige una fecha");
const consent = z.literal(true, "Tienes que aceptar la política de privacidad");
const honeypot = z.string().optional();

export const candidateSchema = z.object({
  name: text(2, 80, "tu nombre"),
  email,
  phone,
  roles: z.array(z.enum(JOB_ROLES)).min(1, "Elige al menos un puesto"),
  languages: z.array(z.enum(LANGUAGES)).min(1, "Elige al menos un idioma"),
  experience: optionalText(1000),
  availableFrom: date,
  fullSeason: z.boolean(),
  housing: z.enum(HOUSING_OPTIONS, "Elige una opción"),
  consent,
  website: honeypot,
});

export const hiringSchema = z.object({
  businessName: text(2, 120, "el nombre del negocio"),
  contactName: text(2, 80, "tu nombre"),
  phone,
  email,
  businessType: z.enum(BUSINESS_TYPES, "Elige el tipo de negocio"),
  rolesNeeded: z.array(z.enum(JOB_ROLES)).min(1, "Elige al menos un puesto"),
  headcount: z
    .number("Escribe cuántas personas necesitas")
    .int("Escribe un número entero")
    .min(1, "Mínimo 1")
    .max(50, "Máximo 50"),
  startDate: date,
  offersHousing: z.boolean(),
  notes: optionalText(1000),
  consent,
  website: honeypot,
});

export const businessLeadSchema = z.object({
  businessName: text(2, 120, "el nombre del negocio"),
  contactName: text(2, 80, "tu nombre"),
  phone,
  email,
  businessType: z.enum(BUSINESS_TYPES, "Elige el tipo de negocio"),
  webOrInstagram: optionalText(200),
  interests: z.array(z.enum(LEAD_INTERESTS)).min(1, "Elige al menos una opción"),
  message: optionalText(1000),
  consent,
  website: honeypot,
});

/** Evento propuesto por un negocio o vecino. Se guarda como «pendiente» y solo sale en la Agenda tras revisarlo a mano. */
export const eventSubmissionSchema = z.object({
  eventName: text(3, 120, "el nombre del evento"),
  eventDate: date,
  startTime: z
    .string()
    .trim()
    .regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/, "Escribe la hora como 18:30")
    .default(""),
  place: text(2, 120, "el lugar"),
  description: text(10, 1000, "de qué va el evento (mínimo 10 caracteres)"),
  link: optionalText(200),
  contactName: text(2, 80, "tu nombre"),
  phone,
  email,
  consent,
  website: honeypot,
});

export type CandidateInput = z.infer<typeof candidateSchema>;
export type HiringInput = z.infer<typeof hiringSchema>;
export type BusinessLeadInput = z.infer<typeof businessLeadSchema>;
export type EventSubmissionInput = z.infer<typeof eventSubmissionSchema>;

export const CV_MAX_BYTES = 4 * 1024 * 1024;
const CV_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};
const CV_EXTENSIONS = Object.keys(CV_TYPES);

function extensionOf(name: string): string {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

/** Tipo de archivo según la extensión (no nos fiamos del que manda el navegador). */
export function cvContentType(name: string): string {
  return CV_TYPES[extensionOf(name)] ?? "application/octet-stream";
}

export function validateCvFile(file: File | null): { ok: true } | { ok: false; error: string } {
  if (!file || file.size === 0) return { ok: true };
  const ext = extensionOf(file.name);
  if (!CV_EXTENSIONS.includes(ext)) return { ok: false, error: "Formato no permitido. Usa PDF, Word o imagen" };
  if (file.size > CV_MAX_BYTES) return { ok: false, error: "El CV no puede superar 4 MB" };
  return { ok: true };
}
