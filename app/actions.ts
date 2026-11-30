"use server";

import { redirect } from "next/navigation";
import type { ZodType } from "zod";
import {
  businessLeadSchema,
  candidateSchema,
  eventSubmissionSchema,
  hiringSchema,
  validateCvFile,
  type CandidateInput,
} from "@/lib/schemas";
import { saveBusinessLead, saveCandidate, saveEventSubmission, saveHiringRequest } from "@/lib/submissions";
import { notifyFounder, type SubmissionKind } from "@/lib/notify";

export type FormState = {
  status: "idle" | "error";
  errors?: Record<string, string>;
  message?: string;
  values?: Record<string, unknown>;
};

const SAVE_ERROR = "No se ha podido enviar, inténtalo de nuevo";
const MULTI = new Set(["roles", "languages", "rolesNeeded", "interests"]);

/** Valores tal cual los escribió el usuario (para volver a pintarlos si hay error). */
function rawValues(fd: FormData): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of new Set(fd.keys())) {
    if (key === "cv" || key.startsWith("$")) continue;
    out[key] = MULTI.has(key) ? fd.getAll(key).map(String) : String(fd.get(key) ?? "");
  }
  return out;
}

function toInput(fd: FormData): Record<string, unknown> {
  const v = rawValues(fd);
  for (const k of MULTI) if (!(k in v)) v[k] = [];
  for (const k of ["fullSeason", "offersHousing"]) if (k in v) v[k] = v[k] === "si";
  if ("headcount" in v) v.headcount = Number(v.headcount);
  v.consent = fd.get("consent") === "on";
  return v;
}

function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const i of issues) {
    const k = String(i.path[0] ?? "form");
    errors[k] ??= i.message;
  }
  return errors;
}

async function handle<T extends { website?: string }>(
  fd: FormData,
  schema: ZodType<T>,
  kind: SubmissionKind,
  save: (input: T) => Promise<void>,
  summary: (input: T) => string,
  extraErrors: Record<string, string> = {},
): Promise<FormState> {
  const values = rawValues(fd);
  if (String(fd.get("website") ?? "").trim() !== "") redirect(`/gracias?tipo=${kind}`);

  const parsed = schema.safeParse(toInput(fd));
  if (!parsed.success || Object.keys(extraErrors).length > 0) {
    const errors = { ...(parsed.success ? {} : fieldErrors(parsed.error.issues)), ...extraErrors };
    return { status: "error", errors, message: "Revisa los campos marcados", values };
  }
  try {
    await save(parsed.data);
  } catch (e) {
    console.error(`[${kind}] save failed`, e);
    return { status: "error", message: SAVE_ERROR, values };
  }
  try {
    await notifyFounder(kind, summary(parsed.data));
  } catch (e) {
    console.error(`[${kind}] notify failed`, e);
  }
  redirect(`/gracias?tipo=${kind}`);
}

const HOUSING_LABELS: Record<CandidateInput["housing"], string> = {
  tengo: "Ya tiene alojamiento",
  no_tengo: "No tiene, pero no lo necesita",
  busco: "Busca alojamiento",
};
const yesNo = (v: boolean) => (v ? "Sí" : "No");
/** Una línea por campo para el email de aviso; los vacíos se muestran como «—». */
const lines = (rows: [string, string][]) => rows.map(([k, v]) => `${k}: ${v.trim() || "—"}`).join("\n");

export async function submitCandidate(_prev: FormState, fd: FormData): Promise<FormState> {
  const raw = fd.get("cv");
  const cv = raw instanceof File && raw.size > 0 ? raw : null;
  const check = validateCvFile(cv);
  const state = await handle(
    fd,
    candidateSchema,
    "trabajo",
    (input) => saveCandidate(input, cv),
    (c) =>
      lines([
        ["Nombre", c.name],
        ["Teléfono", c.phone],
        ["Email", c.email],
        ["Puestos", c.roles.join(", ")],
        ["Idiomas", c.languages.join(", ")],
        ["Disponible desde", c.availableFrom],
        ["Temporada completa", yesNo(c.fullSeason)],
        ["Alojamiento", HOUSING_LABELS[c.housing]],
        ["CV", cv ? "Sí (en Supabase › cvs)" : "No"],
        ["Experiencia", c.experience],
      ]),
    check.ok ? {} : { cv: check.error },
  );
  if (state.values && cv) state.values.hadCv = true;
  return state;
}

export async function submitHiring(_prev: FormState, fd: FormData): Promise<FormState> {
  return handle(fd, hiringSchema, "personal", saveHiringRequest, (h) =>
    lines([
      ["Negocio", `${h.businessName} (${h.businessType})`],
      ["Contacto", h.contactName],
      ["Teléfono", h.phone],
      ["Email", h.email],
      ["Puestos", h.rolesNeeded.join(", ")],
      ["Personas", String(h.headcount)],
      ["Desde", h.startDate],
      ["Ofrece alojamiento", yesNo(h.offersHousing)],
      ["Notas", h.notes],
    ]),
  );
}

export async function submitBusinessLead(_prev: FormState, fd: FormData): Promise<FormState> {
  return handle(fd, businessLeadSchema, "negocio", saveBusinessLead, (b) =>
    lines([
      ["Negocio", `${b.businessName} (${b.businessType})`],
      ["Contacto", b.contactName],
      ["Teléfono", b.phone],
      ["Email", b.email],
      ["Web / Instagram", b.webOrInstagram],
      ["Le interesa", b.interests.join(", ")],
      ["Mensaje", b.message],
    ]),
  );
}

export async function submitEvent(_prev: FormState, fd: FormData): Promise<FormState> {
  return handle(fd, eventSubmissionSchema, "evento", saveEventSubmission, (ev) =>
    lines([
      ["Evento", ev.eventName],
      ["Fecha", ev.startTime ? `${ev.eventDate} a las ${ev.startTime}` : ev.eventDate],
      ["Lugar", ev.place],
      ["Descripción", ev.description],
      ["Enlace", ev.link],
      ["Contacto", ev.contactName],
      ["Teléfono", ev.phone],
      ["Email", ev.email],
      ["Estado", "Pendiente de revisar (Supabase › event_submissions)"],
    ]),
  );
}
