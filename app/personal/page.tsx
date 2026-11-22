import type { Metadata } from "next";
import { FormShell } from "@/components/fields";
import { SiteFooter } from "@/components/SiteFooter";
import { HiringForm } from "./HiringForm";

export const metadata: Metadata = {
  title: "Busco personal para mi negocio",
  description: "Te enviamos candidatos filtrados para tu restaurante, chiringuito, hotel o tienda en Formentera.",
};

export default function Personal() {
  return (
    <>
      <FormShell
        title="Busco personal para mi negocio"
        intro="Cuéntanos qué necesitas y te enviaremos candidatos filtrados."
      >
        <HiringForm />
      </FormShell>
      <SiteFooter />
    </>
  );
}
