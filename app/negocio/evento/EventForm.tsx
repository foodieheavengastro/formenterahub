"use client";

import { useActionState, useRef } from "react";
import { submitEvent, type FormState } from "@/app/actions";
import { ConsentCheckbox, FormMessage, Honeypot, SubmitButton, TextField } from "@/components/fields";
import { useFocusFirstError } from "@/components/useFocusFirstError";

const initial: FormState = { status: "idle" };

export function EventForm() {
  const [state, action, pending] = useActionState(submitEvent, initial);
  const v = state.values;
  const e = state.errors;
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, e);
  return (
    <form ref={formRef} action={action} key={JSON.stringify(state)} className="relative mt-8 flex flex-col gap-6">
      <Honeypot />
      <TextField name="eventName" label="Nombre del evento" values={v} errors={e} />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField name="eventDate" label="Fecha" type="date" values={v} errors={e} />
        <TextField name="startTime" label="Hora de inicio (opcional)" type="time" values={v} errors={e} />
      </div>
      <TextField name="place" label="Lugar" hint="Por ejemplo: plaza de Sant Francesc, Club de Jubilats…" values={v} errors={e} />
      <TextField name="description" label="¿De qué va?" textarea hint="Qué habrá, para quién es y si hay que reservar o pagar." values={v} errors={e} />
      <TextField name="link" label="Web, Instagram o enlace de entradas (opcional)" values={v} errors={e} />
      <TextField name="contactName" label="Persona de contacto" autoComplete="name" values={v} errors={e} />
      <TextField name="phone" label="Teléfono / WhatsApp" type="tel" autoComplete="tel" hint="Si no es español, con prefijo: +39, +44…" values={v} errors={e} />
      <TextField name="email" label="Email" type="email" autoComplete="email" values={v} errors={e} />
      <ConsentCheckbox values={v} errors={e} />
      <FormMessage message={state.message} />
      <SubmitButton pending={pending} />
    </form>
  );
}
