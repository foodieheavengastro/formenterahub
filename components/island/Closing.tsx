import Link from "next/link";
import { LegalRow } from "@/components/SiteFooter";
import { NAV } from "@/lib/island/nav";
import { Mark } from "./SiteHeader";
import { wrap } from "@/lib/island/layout";
import { Arrow } from "./ui";

const ENTRIES = [
  { href: "/trabajo", title: "Busco trabajo", text: "Deja tu perfil y te avisamos de puestos en la isla." },
  { href: "/personal", title: "Busco personal", text: "Te enviamos candidatos filtrados para tu negocio." },
  { href: "/negocio", title: "Tengo un negocio", text: "Más clientes, publicidad o tu evento en la agenda." },
];

/** Cierre y pie: accesos a los formularios, navegación y fila legal. */
export function Closing() {
  return (
    <footer aria-labelledby="cierre-titulo" className="sea sea-hondo mt-auto text-white">
      <div className={`${wrap} pt-16 pb-28 md:pt-20 md:pb-10`}>
        <h2 id="cierre-titulo" className="section-title max-w-xl">
          Trabajo y negocios en Formentera
        </h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {ENTRIES.map((e) => (
            <li key={e.href}>
              <Link href={e.href} className="group flex h-full flex-col rounded-[20px] bg-white/[0.06] p-6 transition-colors hover:bg-white/[0.1]">
                <span className="flex items-center justify-between text-[20px] font-bold">
                  {e.title}
                  <Arrow className="size-5" />
                </span>
                <span className="mt-2 text-white/75">{e.text}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-white/75">
          <span className="font-semibold text-white">Próximamente</span>: vivienda y habitaciones, y segunda mano.
        </p>

        <div className="mt-14 flex flex-col gap-6 border-t border-white/15 pt-8 md:flex-row md:items-center md:justify-between">
          <Mark tone="light" decorative />
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-white/75">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="inline-flex min-h-11 items-center hover:text-white">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-6">
          <LegalRow tone="dark" />
        </div>
      </div>
    </footer>
  );
}
