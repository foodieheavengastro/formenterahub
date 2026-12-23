"use client";

import { useActionState, useRef } from "react";
import { submitBusinessLead, type FormState } from "@/app/actions";
import { BUSINESS_TYPES, LEAD_INTERESTS } from "@/lib/schemas";
import {
  CheckboxGroup,
  ConsentCheckbox,
  FormMessage,
  Honeypot,
  SelectField,
  SubmitButton,
  TextField,
} from "@/components/fields";
import { useFocusFirstError } from "@/components/useFocusFirstError";

const initial: FormState = { status: "idle" };

export function LeadForm() {
  const [state, action, pending] = useActionState(submitBusinessLead, initial);
  const v = state.values;
  const e = state.errors;
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, e);
  return (
    <form ref={formRef} action={action} key={JSON.stringify(state)} className="relative mt-8 flex flex-col gap-6">
      <Honeypot />
      <TextField name="businessName" label="Nombre del negocio" autoComplete="organization" values={v} errors={e} />
      <TextField name="contactName" label="Persona de contacto" autoComplete="name" values={v} errors={e} />
      <TextField name="phone" label="Teléfono / WhatsApp" type="tel" autoComplete="tel" hint="Si no es español, con prefijo: +39, +44…" values={v} errors={e} />
      <TextField name="email" label="Email" type="email" autoComplete="email" values={v} errors={e} />
      <SelectField name="businessType" label="Tipo de negocio" options={BUSINESS_TYPES} values={v} errors={e} />
      <TextField name="webOrInstagram" label="Web o Instagram (opcional)" values={v} errors={e} />
      <CheckboxGroup name="interests" legend="¿Qué te interesa?" options={LEAD_INTERESTS} values={v} errors={e} />
      <TextField name="message" label="Mensaje (opcional)" textarea values={v} errors={e} />
      <ConsentCheckbox values={v} errors={e} />
      <FormMessage message={state.message} />
      <SubmitButton pending={pending} />
    </form>
  );
}
