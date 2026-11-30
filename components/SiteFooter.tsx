import Link from "next/link";
import { INSTAGRAM_URL } from "@/lib/site";

/** Fila legal: la marca, el año, privacidad, Instagram y la línea de créditos. */
export function LegalRow({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div className={`flex flex-col gap-2 text-[14px] md:flex-row md:items-center md:justify-between ${dark ? "text-white/60" : "text-muted"}`}>
      <p>© 2026 FormenteraHub · Formentera, Illes Balears</p>
      <ul className="flex flex-wrap gap-x-5">
        <li>
          <Link href="/privacidad" className={`inline-flex min-h-11 items-center ${dark ? "hover:text-white" : "hover:text-ink"}`}>
            Política de privacidad
          </Link>
        </li>
        <li>
          <a href={INSTAGRAM_URL} className={`inline-flex min-h-11 items-center ${dark ? "hover:text-white" : "hover:text-ink"}`}>
            Instagram
          </a>
        </li>
        <li>
          <Link href="/creditos" className={`inline-flex min-h-11 items-center ${dark ? "hover:text-white" : "hover:text-ink"}`}>
            Fotografías vía Wikimedia Commons · Mapa © OpenStreetMap
          </Link>
        </li>
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto w-[min(100%-40px,1240px)] py-6">
        <LegalRow />
      </div>
    </footer>
  );
}
