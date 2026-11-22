import Link from "next/link";
import { INSTAGRAM_URL } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto px-4 py-8 text-center text-sm text-ink/70">
      <div className="flex flex-wrap justify-center gap-4">
        <a href={INSTAGRAM_URL} className="underline">Instagram</a>
        <Link href="/privacidad" className="underline">Política de privacidad</Link>
      </div>
      <p className="mt-3">© FormenteraHub · Formentera, Illes Balears</p>
    </footer>
  );
}
