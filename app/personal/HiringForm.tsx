"use client";

import { useActionState } from "react";
import { submitHiring, type FormState } from "@/app/actions";
import { BUSINESS_TYPES, JOB_ROLES } from "@/lib/schemas";
import {
  CheckboxGroup,
  ConsentCheckbox,
  FormMessage,
  Honeypot,
  SelectField,
  SubmitButton,
  TextField,
} from "@/components/fields";

const initial: FormState = { status: "idle" };

export function HiringForm() {
  const [state, action, pending] = useActionState(submitHiring, initial);
  const v = state.values;
  const e = state.errors;
  return (
    <form action={action} key={JSON.stringify(state)} className="relative mt-8 flex flex-col gap-6">
      <Honeypot />
      <TextField name="businessName" label="Nombre del negocio" values={v} errors={e} />
      <TextField name="contactName" label="Persona de contacto" values={v} errors={e} />
      <TextField name="phone" label="Teléfono / WhatsApp" type="tel" hint="Si no es español, con prefijo: +39, +44…" values={v} errors={e} />
      <TextField name="email" label="Email" type="email" values={v} errors={e} />
      <SelectField name="businessType" label="Tipo de negocio" options={BUSINESS_TYPES} values={v} errors={e} />
      <CheckboxGroup name="rolesNeeded" legend="¿Qué puestos necesitas?" options={JOB_ROLES} values={v} errors={e} />
      <TextField name="headcount" label="¿Cuántas personas?" type="number" min={1} max={50} values={v} errors={e} />
      <TextField name="startDate" label="Fecha de incorporación" type="date" values={v} errors={e} />
      <SelectField
        name="offersHousing"
        label="¿Ofreces alojamiento?"
        options={[
          ["si", "Sí"],
          ["no", "No"],
        ]}
        values={v}
        errors={e}
      />
      <TextField name="notes" label="Algo más que debamos saber (opcional)" textarea values={v} errors={e} />
      <ConsentCheckbox values={v} errors={e} />
      <FormMessage message={state.message} />
      <SubmitButton pending={pending} />
    </form>
  );
}
