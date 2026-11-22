import { SiteFooter } from "@/components/SiteFooter";

export default function Privacidad() {
  const email = process.env.CONTACT_EMAIL ?? "hola@formenterahub.com";
  return (
    <>
      <main className="mx-auto w-full max-w-xl px-4 pt-12 leading-relaxed">
        <h1 className="text-3xl font-bold text-sea-dark">Política de privacidad</h1>
        <h2 className="mt-6 font-semibold">Responsable</h2>
        <p>FormenteraHub. Contacto: {email}</p>
        <h2 className="mt-6 font-semibold">Para qué usamos tus datos</h2>
        <p>
          Para contactarte sobre lo que nos has pedido. Si te apuntas como candidato, también para compartir tu
          perfil con negocios de Formentera que buscan personal.
        </p>
        <h2 className="mt-6 font-semibold">Cuánto tiempo los guardamos</h2>
        <p>Hasta que nos pidas borrarlos o, como máximo, 2 años.</p>
        <h2 className="mt-6 font-semibold">Tus derechos</h2>
        <p>
          Puedes pedir acceso, rectificación o borrado de tus datos escribiendo a {email}.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
