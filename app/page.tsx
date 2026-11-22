import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";

const entries = [
  { href: "/trabajo", title: "Busco trabajo", text: "Déjanos tu perfil y te avisamos de puestos en la isla." },
  { href: "/personal", title: "Busco personal", text: "Te enviamos candidatos filtrados para tu negocio." },
  { href: "/negocio", title: "Tengo un negocio", text: "Quiero más clientes o publicitarme." },
];

export default function Home() {
  return (
    <>
      <main className="mx-auto w-full max-w-xl px-4 pt-12 pb-6">
        <span className="inline-block rounded-full bg-sea/10 px-3 py-1 text-sm font-semibold text-sea">
          Próximamente
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-sea-dark">FormenteraHub</h1>
        <p className="mt-3 text-lg leading-relaxed">
          Todo lo útil de Formentera en un solo sitio: trabajo, vivienda, eventos, planes y más. Todo el año.
        </p>
        <p className="mt-2 text-ink/70">Apúntate ya y serás de los primeros.</p>

        <nav className="mt-8 flex flex-col gap-4">
          {entries.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className="block rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/10 transition hover:ring-sea"
            >
              <span className="block text-xl font-semibold text-sea-dark">{e.title}</span>
              <span className="mt-1 block text-ink/70">{e.text}</span>
            </Link>
          ))}
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}
