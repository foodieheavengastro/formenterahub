"use client";

import { useIsland } from "./IslandProvider";

/** Cabecera de sección: título a la izquierda; a la derecha una frase y un enlace opcional. */
export function SectionHead({
  id,
  title,
  line,
  link,
  tone = "light",
}: {
  id: string;
  title: React.ReactNode;
  line?: React.ReactNode;
  link?: { href: string; label: string; external?: boolean };
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-10">
      <div className="max-w-2xl">
        <h2 id={`${id}-titulo`} className={`section-title ${dark ? "text-white" : "text-ink"}`}>
          {title}
        </h2>
        {line && <p className={`mt-3 text-[17px] ${dark ? "text-white/75" : "text-muted"}`}>{line}</p>}
      </div>
      {link && (
        <ArrowLink href={link.href} external={link.external} tone={tone} className="shrink-0">
          {link.label}
        </ArrowLink>
      )}
    </header>
  );
}

export function HeartButton({ id, label, floating = false }: { id: string; label: string; floating?: boolean }) {
  const { isFavorite, toggleFavorite } = useIsland();
  const on = isFavorite(id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(id);
      }}
      aria-pressed={on}
      aria-label={on ? `Quitar ${label} de mi lista` : `Guardar ${label} en mi lista`}
      className={`grid size-11 shrink-0 place-items-center rounded-full transition duration-200 active:scale-90 ${
        floating ? "bg-white/95 shadow-md" : "bg-mist hover:bg-line"
      } ${on ? "text-coral" : "text-ink/70 hover:text-coral"}`}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M12 20.5s-7.5-4.6-9.3-9.3C1.4 7.8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.3 4.3 6.7-1.8 4.7-9.3 9.3-9.3 9.3z" />
      </svg>
    </button>
  );
}

/** Chip de filtro (píldora); el activo va en tinta. */
export function Filter({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className="chip">
      {children}
    </button>
  );
}

/** Flecha dibujada: avanza 3px al pasar por su enlace. */
export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" className={`arrow shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" />
    </svg>
  );
}

export function ArrowLink({
  href,
  children,
  external,
  tone = "light",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`link ${tone === "dark" ? "!text-white" : ""} ${className}`}
    >
      {children}
      <Arrow />
    </a>
  );
}

export { wrap } from "@/lib/island/layout";
