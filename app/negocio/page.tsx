import { FormShell } from "@/components/fields";
import { SiteFooter } from "@/components/SiteFooter";
import { LeadForm } from "./LeadForm";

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
