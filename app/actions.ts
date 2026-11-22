"use server";

import { redirect } from "next/navigation";
import type { ZodType } from "zod";
import { businessLeadSchema, candidateSchema, hiringSchema, validateCvFile } from "@/lib/schemas";
import { saveBusinessLead, saveCandidate, saveHiringRequest } from "@/lib/submissions";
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

export async function submitCandidate(_prev: FormState, fd: FormData): Promise<FormState> {
  const raw = fd.get("cv");
  const cv = raw instanceof File && raw.size > 0 ? raw : null;
  const check = validateCvFile(cv);
  const state = await handle(
    fd,
    candidateSchema,
    "trabajo",
    (input) => saveCandidate(input, cv),
    (c) => `${c.name} · ${c.roles.join(", ")} · ${c.phone} · ${c.email} · desde ${c.availableFrom}${cv ? " · con CV" : ""}`,
    check.ok ? {} : { cv: check.error },
  );
  if (state.values && cv) state.values.hadCv = true;
  return state;
}

export async function submitHiring(_prev: FormState, fd: FormData): Promise<FormState> {
  return handle(fd, hiringSchema, "personal", saveHiringRequest, (h) =>
    `${h.businessName} (${h.businessType}) busca ${h.headcount} · ${h.rolesNeeded.join(", ")} · ${h.contactName} ${h.phone} · desde ${h.startDate}`,
  );
}

export async function submitBusinessLead(_prev: FormState, fd: FormData): Promise<FormState> {
  return handle(fd, businessLeadSchema, "negocio", saveBusinessLead, (b) =>
    `${b.businessName} (${b.businessType}) · ${b.interests.join(", ")} · ${b.contactName} ${b.phone} ${b.email}`,
  );
}
