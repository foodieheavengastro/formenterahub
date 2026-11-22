import type { Metadata } from "next";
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
      </FormShell>
      <SiteFooter />
    </>
  );
}
