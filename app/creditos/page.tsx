import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { Mark } from "@/components/island/SiteHeader";
import { PHOTOS } from "@/lib/island/photos";

export const metadata: Metadata = {
  title: "Créditos de las fotografías",
  description: "Autores y licencias de las fotografías y los datos que usa FormenteraHub.",
};

export default function Creditos() {
  return (
    <>
      <main className="mx-auto w-[min(100%-48px,1200px)] pt-8">
        <Link href="/" aria-label="Volver al inicio">
          <Mark />
        </Link>
        <h1 className="mt-12 text-[clamp(32px,4.4vw,52px)] leading-[1.08]">Créditos de las fotografías</h1>
        <p className="mt-4 max-w-[40rem] text-muted">
          Las fotografías vienen de Wikimedia Commons, con licencias Creative Commons o de dominio público. Las hemos recortado y comprimido para la
          web. El mapa de la isla se ha dibujado con la costa de OpenStreetMap (ODbL) y el tiempo viene de Open-Meteo (CC BY 4.0).
        </p>
        <ul className="rows mt-10 border-t border-line">
          {Object.values(PHOTOS).map((p) => (
            <li key={p.src} className="grid gap-1 py-4 md:grid-cols-[1fr_auto] md:gap-6">
              <span>{p.alt}</span>
              <span className="text-muted">
                <a href={p.page} target="_blank" rel="noopener noreferrer" className="u-link text-sea">
                  {p.by}
                </a>{" "}
                ·{" "}
                <a href={p.licenceUrl} target="_blank" rel="noopener noreferrer" className="u-link">
                  {p.licence}
                </a>
              </span>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
