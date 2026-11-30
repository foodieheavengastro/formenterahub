"use client";

import { useEffect, useState } from "react";
import {
  EMPLOYERS,
  EMPLOYER_TYPES,
  JOB_LINKS,
  buildApplication,
  mailtoHref,
  nextSeason,
  type Applicant,
  type Employer,
  type EmployerType,
} from "@/lib/island/jobs";
import { useNow } from "./IslandProvider";
import { Arrow, Filter } from "./ui";

const STORAGE_KEY = "fh:candidatura";

const FIELDS: { key: keyof Applicant; label: string; placeholder: string; required?: boolean }[] = [
  { key: "name", label: "Tu nombre", placeholder: "Lucía García", required: true },
  { key: "experience", label: "Tu experiencia", placeholder: "sala y barra, 2 temporadas en Ibiza", required: true },
  { key: "languages", label: "Tus idiomas", placeholder: "español, inglés e italiano" },
  { key: "from", label: "Empiezas en", placeholder: "abril" },
  { key: "to", label: "Terminas en", placeholder: "octubre" },
  { key: "phone", label: "Tu teléfono", placeholder: "600 000 000" },
];

const action = "inline-flex min-h-11 items-center gap-1.5 font-medium text-sea";

/** Escribir directamente a las empresas: los datos se quedan en el navegador y rellenan cada email. */
export function JobsKit() {
  const [me, setMe] = useState<Applicant>({});
  const [type, setType] = useState<EmployerType | "todo">("todo");
  const [copied, setCopied] = useState<string | null>(null);
  const now = useNow(3_600_000);
  const season = now ? nextSeason(now) : "próxima";

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- se lee una vez al montar
      setMe(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}"));
    } catch {}
  }, []);

  const update = (key: keyof Applicant, value: string) => {
    const next = { ...me, [key]: value };
    setMe(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const ready = Boolean(me.name?.trim() && me.experience?.trim());
  const list = EMPLOYERS.filter((e) => type === "todo" || e.type === type);

  async function copy(e: Employer) {
    const { subject, body } = buildApplication(me, e, season);
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${body}`);
      setCopied(e.id);
      setTimeout(() => setCopied(null), 2000);
    } catch {}
  }

  return (
    <section id="empresas" aria-labelledby="empresas-titulo" className="mx-auto w-[min(100%-48px,1200px)] scroll-mt-8 pt-20">
      <div className="grid gap-4 md:grid-cols-2 md:items-end md:gap-6">
        <h2 id="empresas-titulo" className="text-[clamp(30px,3.6vw,44px)] leading-[1.08]">
          Escribir tú a las empresas
        </h2>
        <p className="text-muted">
          Rellena tus datos una vez y cada email sale con tu nombre y el de la empresa. Se guardan solo en este navegador.
        </p>
      </div>

      <div className="card mt-8 grid gap-x-6 gap-y-4 p-6 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <label key={f.key} className={f.key === "experience" ? "sm:col-span-2" : ""}>
            <span className="text-[15px] font-medium">
              {f.label}
              {f.required && <span className="text-muted"> (necesario)</span>}
            </span>
            <input
              value={me[f.key] ?? ""}
              onChange={(e) => update(f.key, e.target.value)}
              placeholder={f.placeholder}
              autoComplete={f.key === "name" ? "name" : f.key === "phone" ? "tel" : "off"}
              className="field mt-1"
            />
          </label>
        ))}
      </div>
      <p className="mt-4 text-muted" aria-live="polite">
        {ready
          ? "Al pulsar «Escribir email» se abre tu correo con el mensaje listo. Adjunta tu CV en PDF antes de enviarlo."
          : "Escribe tu nombre y tu experiencia para preparar los emails."}
      </p>

      <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
        <h3 className="text-[26px] leading-tight">Empresas que contratan</h3>
        <div className="no-scrollbar flex gap-6 overflow-x-auto" role="group" aria-label="Tipo de empresa">
          <Filter active={type === "todo"} onClick={() => setType("todo")}>
            Todas
          </Filter>
          {EMPLOYER_TYPES.map((t) => (
            <Filter key={t.id} active={type === t.id} onClick={() => setType(t.id)}>
              {t.name}
            </Filter>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="mt-4 border-t border-line py-8 text-muted">Aún no tenemos contactos de este tipo. Mientras, apúntate a la bolsa.</p>
      ) : (
        <ul className="card mt-4 divide-y divide-line px-5">
          {list.map((e) => {
            const app = buildApplication(me, e, season);
            return (
              <li key={e.id} className="grid gap-2 py-4 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <h4 className="font-display text-[22px] leading-tight">{e.name}</h4>
                  <p className="text-muted">
                    {e.group ?? EMPLOYER_TYPES.find((t) => t.id === e.type)?.name}
                    {e.email && ` · ${e.email}`}
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-6">
                  {e.email &&
                    (ready ? (
                      <a href={mailtoHref(e.email, app.subject, app.body)} className={action}>
                        <span className="u-link">Escribir email</span>
                        <Arrow />
                      </a>
                    ) : (
                      <span className="inline-flex min-h-11 items-center font-medium text-muted" aria-disabled="true">
                        Escribir email
                      </span>
                    ))}
                  {(e.form ?? e.portal) && (
                    <a href={(e.form ?? e.portal)!} target="_blank" rel="noopener noreferrer" className={action}>
                      <span className="u-link">{e.form ? "Abrir su formulario" : "Ver sus ofertas"}</span>
                      <Arrow />
                    </a>
                  )}
                  <button type="button" onClick={() => copy(e)} disabled={!ready} className={`${action} disabled:text-muted disabled:cursor-not-allowed`}>
                    <span className={ready ? "u-link" : ""}>{copied === e.id ? "Mensaje copiado" : "Copiar el mensaje"}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-x-6">
        <span className="text-muted">Más ofertas:</span>
        {JOB_LINKS.map((l) => (
          <a key={l.web} href={l.web} target="_blank" rel="noopener noreferrer" className={action}>
            <span className="u-link">{l.name}</span>
            <Arrow />
          </a>
        ))}
      </div>
      <p className="mt-2 text-muted">Solo mostramos los contactos que cada empresa publica en su propia web.</p>
    </section>
  );
}
