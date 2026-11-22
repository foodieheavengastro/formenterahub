import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { Logo } from "@/components/Logo";

const entries = [
  { href: "/trabajo", title: "Busco trabajo", text: "Déjanos tu perfil y te avisamos de puestos en la isla. Gratis." },
  { href: "/personal", title: "Busco personal", text: "Te enviamos candidatos filtrados para tu negocio." },
  { href: "/negocio", title: "Tengo un negocio", text: "Quiero más clientes o publicitarme." },
];

const sections = [
  ["Empleo", "Ofertas y candidatos filtrados"],
  ["Vivienda", "Alquileres y habitaciones"],
  ["Eventos", "La agenda de la isla, todo el año"],
  ["Mapa", "Restaurantes, actividades, spots y atardeceres"],
  ["Segunda mano", "Compra y vende entre vecinos"],
  ["Comunidad", "Avisos, iniciativas y asociaciones"],
];

const reasons = [
  ["Todo en un sitio", "Lo que hoy está repartido en mil grupos de Facebook, WhatsApp y Telegram."],
  ["Revisado a mano", "Cada anuncio se revisa antes de publicarse para frenar el spam y las estafas."],
  ["Todo el año", "Para quien vive aquí en invierno, no solo para el verano."],
];

export default function Home() {
  return (
    <>
      <main className="mx-auto w-full max-w-xl px-4 pt-8 pb-6">
        <Logo />
        <span className="mt-8 block w-fit rounded-full bg-sunset/15 px-3 py-1 text-sm font-bold text-sea-dark">
          Próximamente
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-sea-dark">
          <span className="sr-only">FormenteraHub: </span>Todo lo útil de Formentera, en un sitio
        </h1>
        <p className="mt-3 text-lg leading-relaxed">Trabajo, vivienda, eventos, planes y más. Todo el año.</p>
        <p className="mt-2 text-ink/70">Apúntate ya y serás de los primeros.</p>

        <nav className="mt-8 flex flex-col gap-4">
          {entries.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className="block rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/10 transition hover:ring-sea"
            >
              <span className="flex items-center justify-between text-xl font-bold text-sea-dark">
                {e.title}
                <span aria-hidden="true" className="text-sea">→</span>
              </span>
              <span className="mt-1 block text-ink/70">{e.text}</span>
            </Link>
          ))}
        </nav>

        <section className="mt-14">
          <h2 className="text-2xl font-bold tracking-tight text-sea-dark">Qué vas a encontrar</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3">
            {sections.map(([title, text]) => (
              <li key={title} className="rounded-2xl bg-sea-dark/5 p-4">
                <span className="block font-bold text-sea-dark">{title}</span>
                <span className="mt-1 block text-sm text-ink/70">{text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 rounded-3xl bg-sea-dark p-6 text-sand">
          <h2 className="text-2xl font-bold tracking-tight">Por qué FormenteraHub</h2>
          <ul className="mt-4 space-y-4">
            {reasons.map(([title, text]) => (
              <li key={title}>
                <span className="block font-bold text-turquoise">{title}</span>
                <span className="block text-sand/80">{text}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
