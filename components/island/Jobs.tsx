import Image from "next/image";
import Link from "next/link";
import { EMPLOYERS } from "@/lib/island/jobs";
import { PHOTOS } from "@/lib/island/photos";
import { IconBriefcase } from "./icons";
import { wrap } from "@/lib/island/layout";
import { Arrow } from "./ui";

/** En la portada solo la bolsa de empleo; el kit para escribir a las empresas vive en /trabajo. */
export function Jobs() {
  return (
    <section id="trabajo" aria-labelledby="trabajo-titulo" className={`${wrap} scroll-mt-20 pb-16 md:pb-24`}>
      <div className="card grid overflow-hidden md:grid-cols-2">
        <div className="p-6 md:p-10">
          <span className="grid size-12 place-items-center rounded-2xl bg-ocean-soft text-ocean">
            <IconBriefcase className="size-6" />
          </span>
          <h2 id="trabajo-titulo" className="section-title mt-5">
            Trabajo de temporada en la isla
          </h2>
          <p className="mt-3 text-[17px] text-muted">
            Deja tu perfil una vez y te avisamos por email o WhatsApp cuando un negocio de la isla busque a alguien como tú. Gratis, con o sin CV.
          </p>
          <ul className="mt-5 grid gap-2 text-[15px]">
            {["La temporada va de abril a octubre", "Lo mejor es buscar entre enero y marzo", "Borras tus datos cuando quieras"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="grid size-5 place-items-center rounded-full bg-teal-soft text-teal">
                  <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="m3.5 8.5 3 3 6-7" />
                  </svg>
                </span>
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/trabajo" className="btn btn-primary">
              Apuntarme a la bolsa <Arrow />
            </Link>
            <Link href="/trabajo#empresas" className="btn btn-secondary">
              Escribir a {EMPLOYERS.length} empresas
            </Link>
          </div>
        </div>
        <div className="relative min-h-[260px]">
          <Image src={PHOTOS.port.src} alt={PHOTOS.port.alt} width={PHOTOS.port.width} height={PHOTOS.port.height} sizes="(min-width: 768px) 50vw, 100vw" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </div>
    </section>
  );
}
