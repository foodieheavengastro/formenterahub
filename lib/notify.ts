import "server-only";
import { isFakeBackend } from "./env";

export type SubmissionKind = "trabajo" | "personal" | "negocio" | "evento";

const SUBJECTS: Record<SubmissionKind, string> = {
  trabajo: "Nuevo candidato",
  personal: "Un negocio busca personal",
  negocio: "Un negocio quiere más clientes",
  evento: "Evento pendiente de revisar",
};

/** Avisa al fundador por email. Nunca lanza: si falla, solo lo registra. */
export async function notifyFounder(kind: SubmissionKind, summary: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.FOUNDER_EMAIL;
  if (isFakeBackend() || !key || !to) {
    console.log(`[notify] ${SUBJECTS[kind]}: ${summary}`);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "FormenteraHub <onboarding@resend.dev>",
        to: [to],
        subject: `FormenteraHub · ${SUBJECTS[kind]}`,
        text: summary,
      }),
    });
    if (!res.ok) console.error(`[notify] Resend ${res.status}: ${await res.text()}`);
  } catch (e) {
    console.error("[notify] error", e);
  }
}
