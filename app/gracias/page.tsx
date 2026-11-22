import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";

export default function Gracias() {
  return (
    <>
      <main className="mx-auto w-full max-w-xl px-4 pt-16 text-center">
        <h1 className="text-3xl font-bold text-sea-dark">¡Recibido!</h1>
        <p className="mt-4 text-lg">Te contactaremos cuando abramos.</p>
        <p className="mt-2 text-ink/70">
          Mientras tanto, síguenos en{" "}
          <a href="https://www.instagram.com/formenterahub" className="underline">Instagram</a>.
        </p>
        <Link href="/" className="mt-8 inline-block rounded-full bg-sea px-6 py-3 font-semibold text-white">
          Volver al inicio
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
