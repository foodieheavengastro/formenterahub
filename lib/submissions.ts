import "server-only";
import { getSupabase } from "./supabase";
import { isFakeBackend } from "./env";
import {
  cvContentType,
  type BusinessLeadInput,
  type CandidateInput,
  type EventSubmissionInput,
  type HiringInput,
} from "./schemas";

const fake = isFakeBackend;

function safeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-60);
}

async function insert(table: string, row: Record<string, unknown>): Promise<void> {
  if (fake()) return;
  const { error } = await getSupabase().from(table).insert(row);
  if (error) throw new Error(`${table}: ${error.message}`);
}

export async function uploadCv(cv: File): Promise<string> {
  const path = `${crypto.randomUUID()}-${safeName(cv.name)}`;
  if (fake()) return path;
  const contentType = cvContentType(cv.name);
  const body = new Blob([await cv.arrayBuffer()], { type: contentType });
  const { error } = await getSupabase().storage.from("cvs").upload(path, body, { contentType });
  if (error) throw new Error(`cvs: ${error.message}`);
  return path;
}

export async function saveCandidate(input: CandidateInput, cv: File | null): Promise<void> {
  const cvPath = cv && cv.size > 0 ? await uploadCv(cv) : null;
  try {
    await insertCandidate(input, cvPath);
  } catch (e) {
    if (cvPath && !fake()) await getSupabase().storage.from("cvs").remove([cvPath]).catch(() => {});
    throw e;
  }
}

async function insertCandidate(input: CandidateInput, cvPath: string | null): Promise<void> {
  await insert("candidates", {
    name: input.name,
    email: input.email,
    phone: input.phone,
    roles: input.roles,
    languages: input.languages,
    experience: input.experience,
    available_from: input.availableFrom,
    full_season: input.fullSeason,
    housing: input.housing,
    cv_path: cvPath,
  });
}

export async function saveHiringRequest(input: HiringInput): Promise<void> {
  await insert("hiring_requests", {
    business_name: input.businessName,
    contact_name: input.contactName,
    phone: input.phone,
    email: input.email,
    business_type: input.businessType,
    roles_needed: input.rolesNeeded,
    headcount: input.headcount,
    start_date: input.startDate,
    offers_housing: input.offersHousing,
    notes: input.notes,
  });
}

export async function saveBusinessLead(input: BusinessLeadInput): Promise<void> {
  await insert("business_leads", {
    business_name: input.businessName,
    contact_name: input.contactName,
    phone: input.phone,
    email: input.email,
    business_type: input.businessType,
    web_or_instagram: input.webOrInstagram,
    interests: input.interests,
    message: input.message,
  });
}

/** Guarda el evento como «pendiente» (valor por defecto de la tabla). No sale en la Agenda hasta revisarlo. */
export async function saveEventSubmission(input: EventSubmissionInput): Promise<void> {
  await insert("event_submissions", {
    event_name: input.eventName,
    event_date: input.eventDate,
    start_time: input.startTime || null,
    place: input.place,
    description: input.description,
    link: input.link,
    contact_name: input.contactName,
    phone: input.phone,
    email: input.email,
  });
}
