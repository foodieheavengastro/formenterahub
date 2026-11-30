import Link from "next/link";
import { Suspense } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { GraciasText } from "./GraciasText";

export default function Gracias() {
  return (
    <>
      <main className="mx-auto w-full max-w-xl px-4 pt-16 text-center">
        <h1 className="text-[clamp(32px,4.4vw,48px)] leading-[1.08]">¡Recibido!</h1>
        <Suspense fallback={<p className="mt-4 text-lg">Te contactaremos cuando abramos.</p>}>
          <GraciasText />
        </Suspense>
        <p className="mt-2 text-ink/70">
          Mientras tanto, síguenos en{" "}
          <a href="https://www.instagram.com/formenterahub" className="underline">Instagram</a>.
        </p>
        <Link href="/" className="btn btn-primary mt-8">
          Volver al inicio
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
