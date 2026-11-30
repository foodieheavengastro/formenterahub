import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./Logo";

type Values = Record<string, unknown> | undefined;
type Errors = Record<string, string> | undefined;

const inputCls =
  "field mt-1 block py-3 text-base";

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
              className="flex items-center gap-2 rounded-full border border-line bg-white px-3 py-2 has-[:checked]:border-sea has-[:checked]:bg-sea/10"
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
    <main className="mx-auto w-full max-w-2xl px-4 pt-8 pb-10">
      <div className="flex items-center justify-between">
        <Link href="/" aria-label="Volver al inicio">
          <Logo />
        </Link>
        <Link href="/" className="text-sm font-medium text-ink/60 hover:text-sea">
          ← Volver
        </Link>
      </div>
      <div className="card mt-8 p-6 md:p-10">
        <h1 className="text-[clamp(32px,4.4vw,48px)] leading-[1.08]">{props.title}</h1>
        <p className="mt-3 text-lg text-muted">{props.intro}</p>
        {props.children}
      </div>
    </main>
  );
}

export function FormMessage({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="border-l-2 border-alert bg-red-50 p-3 font-medium text-alert">
      {message}
    </p>
  ) : null;
}

export function SubmitButton({ pending }: { pending: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn btn-primary w-full disabled:opacity-60"
    >
      {pending ? "Enviando…" : "Enviar"}
    </button>
  );
}
