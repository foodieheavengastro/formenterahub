"use client";

import { useActionState, useState } from "react";
import { submitCandidate, type FormState } from "@/app/actions";
import { JOB_ROLES, LANGUAGES, validateCvFile } from "@/lib/schemas";
import {
  CheckboxGroup,
  ConsentCheckbox,
  ErrorText,
  FormMessage,
  Honeypot,
  SelectField,
  SubmitButton,
  TextField,
} from "@/components/fields";

const initial: FormState = { status: "idle" };

export function CandidateForm() {
  const [state, action, pending] = useActionState(submitCandidate, initial);
  const [cvError, setCvError] = useState<string | undefined>();
  const v = state.values;
  const e = state.errors;
  return (
    <form action={action} key={JSON.stringify(state)} className="relative mt-8 flex flex-col gap-6">
      <Honeypot />
      <TextField name="name" label="Nombre y apellidos" values={v} errors={e} />
      <TextField name="email" label="Email" type="email" values={v} errors={e} />
      <TextField name="phone" label="Teléfono / WhatsApp" type="tel" hint="Si no es español, con prefijo: +39, +44…" values={v} errors={e} />
      <CheckboxGroup name="roles" legend="¿Qué puestos te interesan?" options={JOB_ROLES} values={v} errors={e} />
      <CheckboxGroup name="languages" legend="Idiomas que hablas" options={LANGUAGES} values={v} errors={e} />
      <TextField
        name="experience"
        label="Experiencia (opcional)"
        textarea
        hint="Dónde has trabajado, cuántas temporadas…"
        values={v}
        errors={e}
      />
      <TextField name="availableFrom" label="Disponible desde" type="date" values={v} errors={e} />
      <SelectField
        name="fullSeason"
        label="Toda la temporada"
        options={[
          ["si", "Sí"],
          ["no", "No, solo una parte"],
        ]}
        values={v}
        errors={e}
      />
      <SelectField
        name="housing"
        label="Alojamiento"
        options={[
          ["tengo", "Ya tengo alojamiento"],
          ["no_tengo", "No tengo, pero no lo necesito"],
          ["busco", "Busco alojamiento"],
        ]}
        values={v}
        errors={e}
      />
      <div>
        <label htmlFor="f-cv" className="block font-medium">
          CV (opcional · PDF, Word o imagen · máx. 4 MB)
        </label>
        <input
          id="f-cv"
          name="cv"
          type="file"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          className="mt-1 block w-full text-sm"
          onChange={(ev) => {
            const f = ev.currentTarget.files?.[0] ?? null;
            const r = validateCvFile(f);
            setCvError(r.ok ? undefined : r.error);
            if (!r.ok) ev.currentTarget.value = "";
          }}
        />
        <ErrorText msg={cvError ?? e?.cv ?? (v?.hadCv ? "Vuelve a adjuntar tu CV" : undefined)} />
      </div>
      <ConsentCheckbox values={v} errors={e} />
      <FormMessage message={state.message} />
      <SubmitButton pending={pending} />
    </form>
  );
}
