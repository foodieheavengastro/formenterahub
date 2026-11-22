import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./Logo";

type Values = Record<string, unknown> | undefined;
type Errors = Record<string, string> | undefined;

const inputCls =
  "mt-1 block w-full rounded-xl border border-ink/20 bg-white px-3 py-3 text-base focus:border-sea focus:outline-none";

export function ErrorText({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1 text-sm font-medium text-red-700">{msg}</p> : null;
}

export function TextField(props: {
  name: string;
  label: string;
  type?: string;
  values: Values;
  errors: Errors;
  textarea?: boolean;
  hint?: string;
  min?: number;
  max?: number;
}) {
  const { name, label, type = "text", values, errors, textarea, hint, min, max } = props;
  const id = `f-${name}`;
  const value = (values?.[name] as string | undefined) ?? "";
  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      {hint && <p className="text-sm text-ink/60">{hint}</p>}
      {textarea ? (
        <textarea id={id} name={name} defaultValue={value} rows={4} className={inputCls} />
      ) : (
        <input id={id} name={name} type={type} defaultValue={value} min={min} max={max} className={inputCls} />
      )}
      <ErrorText msg={errors?.[name]} />
    </div>
  );
}

export function SelectField(props: {
  name: string;
  label: string;
  options: readonly (string | readonly [string, string])[];
  values: Values;
  errors: Errors;
}) {
  const { name, label, options, values, errors } = props;
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      <select id={id} name={name} defaultValue={(values?.[name] as string) ?? ""} className={inputCls}>
        <option value="" disabled>
          Elige una opción
        </option>
        {options.map((o) => {
          const [value, text] = typeof o === "string" ? [o, o] : o;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
      <ErrorText msg={errors?.[name]} />
    </div>
  );
}

export function CheckboxGroup(props: {
  name: string;
  legend: string;
  options: readonly string[];
  values: Values;
  errors: Errors;
}) {
  const { name, legend, options, values, errors } = props;
  const selected = (values?.[name] as string[] | undefined) ?? [];
  return (
    <fieldset>
      <legend className="font-medium">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => {
          const id = `f-${name}-${o}`;
          return (
            <label
              key={o}
              htmlFor={id}
              className="flex items-center gap-2 rounded-full border border-ink/20 bg-white px-3 py-2 has-[:checked]:border-sea has-[:checked]:bg-sea/10"
            >
              <input
                id={id}
                type="checkbox"
                name={name}
                value={o}
                defaultChecked={selected.includes(o)}
                className="accent-sea"
              />
              {o}
            </label>
          );
        })}
      </div>
      <ErrorText msg={errors?.[name]} />
    </fieldset>
  );
}

export function ConsentCheckbox({ values, errors }: { values: Values; errors: Errors }) {
  return (
    <div>
      <label className="flex items-start gap-3">
        <input type="checkbox" name="consent" defaultChecked={values?.consent === "on"} className="mt-1 h-5 w-5 accent-sea" />
        <span>
          He leído y acepto la{" "}
          <a href="/privacidad" target="_blank" className="underline">
            política de privacidad
          </a>
        </span>
      </label>
      <ErrorText msg={errors?.consent} />
    </div>
  );
}

/** Campo trampa para bots: invisible para personas. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="hidden">
      <label>
        No rellenes esto
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function FormShell(props: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-10 pb-6">
      <Link href="/" aria-label="Volver al inicio">
        <Logo size={36} />
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-sea-dark">{props.title}</h1>
      <p className="mt-2 text-ink/70">{props.intro}</p>
      {props.children}
    </main>
  );
}

export function FormMessage({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-800">
      {message}
    </p>
  ) : null;
}

export function SubmitButton({ pending }: { pending: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-full bg-sea px-6 py-4 text-lg font-semibold text-white disabled:opacity-60"
    >
      {pending ? "Enviando…" : "Enviar"}
    </button>
  );
}
