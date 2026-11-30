import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Cómo trata FormenteraHub tus datos personales.",
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-[24px] leading-tight">{title}</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}

export default function Privacidad() {
  const email = process.env.CONTACT_EMAIL ?? "hola@formenterahub.com";
  const owner = process.env.LEGAL_OWNER;
  return (
    <>
      <main className="mx-auto w-full max-w-xl px-4 pt-12 leading-relaxed">
        <h1 className="text-[clamp(32px,4.4vw,48px)] leading-[1.08]">Política de privacidad</h1>
        <p className="mt-2 text-sm text-ink/60">Última actualización: noviembre de 2026</p>

        <Section title="Responsable">
          <p>
            FormenteraHub{owner ? ` (${owner})` : ""}, Formentera, Illes Balears. Contacto: {email}
          </p>
        </Section>

        <Section title="Qué datos recogemos">
          <p>
            Los que nos das en los formularios: nombre, email, teléfono y, según el caso, puestos que buscas u ofreces,
            idiomas, disponibilidad, experiencia, CV y datos de tu negocio.
          </p>
        </Section>

        <Section title="Para qué los usamos">
          <ul className="list-disc space-y-1 pl-5">
            <li>Contactarte sobre lo que nos has pedido.</li>
            <li>
              Si te apuntas como candidato: enseñar tu perfil y tu CV a negocios de Formentera que buscan personal y
              encajan con lo que buscas.
            </li>
            <li>Si tienes un negocio: ofrecerte los servicios de FormenteraHub (candidatos, mapa, publicidad).</li>
          </ul>
          <p>No vendemos tus datos ni los usamos para nada más.</p>
        </Section>

        <Section title="Base legal">
          <p>
            Tu consentimiento, que nos das al marcar la casilla del formulario. Puedes retirarlo cuando quieras
            escribiéndonos.
          </p>
        </Section>

        <Section title="Quién recibe tus datos">
          <ul className="list-disc space-y-1 pl-5">
            <li>Negocios de Formentera que buscan personal (solo en el caso de candidatos).</li>
            <li>
              Proveedores que nos dan el servicio técnico: Vercel (alojamiento de la web), Supabase (base de datos, con
              servidores en la Unión Europea) y Resend (envío de emails). Tratan los datos solo por cuenta nuestra.
            </li>
          </ul>
        </Section>

        <Section title="Cuánto tiempo los guardamos">
          <p>Hasta que nos pidas borrarlos o, como máximo, 2 años desde que te apuntaste.</p>
        </Section>

        <Section title="Lo que se guarda solo en tu dispositivo">
          <p>
            Los sitios que guardas con el corazón («Mi lista») y los datos que escribes en «Tu candidatura» se guardan
            únicamente en el almacenamiento local de tu navegador. No nos llegan ni los vemos. Puedes borrarlos limpiando
            los datos del sitio en tu navegador. No usamos cookies de seguimiento. El tiempo lo consultamos desde nuestro
            servidor, así que tu navegador no se conecta a servicios meteorológicos.
          </p>
        </Section>

        <Section title="Tus derechos">
          <p>
            Puedes pedir acceso, rectificación, borrado, oposición, limitación o portabilidad de tus datos escribiendo a{" "}
            {email}. Si crees que no los tratamos bien, puedes reclamar ante la Agencia Española de Protección de Datos
            (aepd.es).
          </p>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
