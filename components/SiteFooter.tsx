import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto px-4 py-8 text-center text-sm text-ink/70">
      <div className="flex flex-wrap justify-center gap-4">
        <a href="https://www.instagram.com/formenterahub" className="underline">Instagram</a>
        <a href="https://www.tiktok.com/@formenterahub" className="underline">TikTok</a>
        <Link href="/privacidad" className="underline">Política de privacidad</Link>
      </div>
      <p className="mt-3">© FormenteraHub</p>
    </footer>
  );
}
