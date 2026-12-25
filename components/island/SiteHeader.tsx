"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { NAV } from "@/lib/island/nav";
import { IconClose, IconMenu } from "./icons";
import { Arrow, wrap } from "./ui";


export function Mark({ tone = "dark", decorative = false }: { tone?: "dark" | "light"; decorative?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Image src="/logo-icon.svg" alt={decorative ? "" : "Logo de FormenteraHub"} width={32} height={32} priority className="rounded-[9px]" />
      <span className={`text-[19px] font-bold tracking-[-0.02em] ${tone === "light" ? "text-white" : "text-ink"}`}>
        Formentera<span className={tone === "light" ? "text-[#7cc4ec]" : "text-ocean"}>Hub</span>
      </span>
    </span>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const target = document.querySelector("[data-hero-bar]");
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting));
    io.observe(target);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const ids = ["hoy", "noticias", "playas", "planes", "agenda", "sitios", "lista", "servicios", "trabajo"];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting)[0];
        if (hit) setCurrent(hit.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  // En «La playa de hoy» la barra no se esconde (así «Pregúntame» no queda suelto sobre las playas): lleva a lo siguiente útil, la agenda.
  const bar =
    current === "trabajo"
      ? { href: "/trabajo", label: "Busco trabajo", short: "Trabajo" }
      : current === "playas"
        ? { href: "#agenda", label: "Ver la agenda", short: "Agenda" }
        : { href: "#playas", label: "Ver la playa de hoy", short: "Ver playas" };
  const hideBar = heroVisible;

  return (
    <>
      <a href="#playas" className="sr-only z-50 rounded-full bg-ink px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Saltar al contenido
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-40 border-b border-line/80 bg-white/85 backdrop-blur-md transition-transform duration-300 ${heroVisible ? "-translate-y-full" : ""}`}
        aria-hidden={heroVisible}
        inert={heroVisible}
      >
        <div className={`${wrap} flex h-[68px] items-center justify-between gap-6`}>
          <Link href="/" aria-label="FormenteraHub, inicio">
            <Mark />
          </Link>
          <nav aria-label="Secciones" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => {
                const on = current === n.href.slice(1);
                return (
                  <li key={n.href}>
                    <a
                      href={n.href}
                      aria-current={on ? "location" : undefined}
                      className={`rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors ${on ? "bg-mist text-ink" : "text-muted hover:text-ink"}`}
                    >
                      {n.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <a href="#lista" className="btn btn-secondary btn-sm hidden md:inline-flex">
              Mi lista
            </a>
            <a href="#playas" className="btn btn-primary btn-sm hidden lg:inline-flex">
              Ver la playa de hoy
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              className="grid size-11 place-items-center rounded-full bg-mist lg:hidden"
            >
              {open ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <nav id="menu-movil" aria-label="Menú" className="fixed inset-x-0 top-[68px] bottom-0 z-40 overflow-y-auto bg-white px-5 pt-4 pb-10 lg:hidden">
          <ul className="grid gap-1">
            {[...NAV, { href: "#lista", label: "Mi lista" }].map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center justify-between rounded-2xl px-4 text-[20px] font-semibold hover:bg-mist">
                  {n.label}
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
          <a href="#playas" onClick={() => setOpen(false)} className="btn btn-primary mt-6 w-full">
            Ver la playa de hoy
          </a>
        </nav>
      )}

      <nav
        aria-label="Acción principal"
        aria-hidden={hideBar}
        inert={hideBar}
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-300 md:hidden ${
          hideBar ? "translate-y-full" : ""
        }`}
      >
        {/* A la derecha queda el hueco del botón «Pregúntame» (Assistant.tsx). */}
        <a href={bar.href} className="btn btn-primary w-[calc(100%-158px)] !px-3 whitespace-nowrap" tabIndex={hideBar ? -1 : 0}>
          {/* Por debajo de 360 px el texto largo no cabe junto a «Pregúntame». */}
          <span className="max-[359px]:hidden">{bar.label}</span>
          <span className="min-[360px]:hidden">{bar.short}</span>
        </a>
      </nav>
    </>
  );
}
