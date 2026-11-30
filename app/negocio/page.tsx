import type { Metadata } from "next";
import Link from "next/link";
import { FormShell } from "@/components/fields";
import { SiteFooter } from "@/components/SiteFooter";
import { LeadForm } from "./LeadForm";

export const metadata: Metadata = {
  title: "Tengo un negocio en Formentera",
  description: "Aparece en el mapa de FormenteraHub, destaca tu negocio o anúnciate en nuestras redes.",
};

export default function Negocio() {
  return (
    <>
      <FormShell
        title="Quiero más clientes"
        intro="Aparece en el mapa de FormenteraHub, destaca tu negocio o anúnciate en nuestras redes."
      >
        <LeadForm />
        <p className="mt-8 border-t border-line pt-6 text-muted">
          ¿Solo quieres anunciar un concierto, una fiesta o un mercadillo?{" "}
          <Link href="/negocio/evento" className="font-medium text-sea underline">
            Publica tu evento en la Agenda
          </Link>
          .
        </p>
      </FormShell>
      <SiteFooter />
    </>
  );
}
