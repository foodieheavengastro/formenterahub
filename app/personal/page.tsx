import type { Metadata } from "next";
import { FormShell } from "@/components/fields";
import { SiteFooter } from "@/components/SiteFooter";
import { HiringForm } from "./HiringForm";

export const metadata: Metadata = {
  title: "Busco personal para mi negocio",
  description: "Cuéntanos qué personal necesita tu restaurante, chiringuito, hotel o tienda en Formentera.",
};

export default function Personal() {
  return (
    <>
      <FormShell
        title="Busco personal para mi negocio"
        intro="Estamos preparando la bolsa de trabajo. Cuéntanos qué necesitas y te contactaremos cuando esté en marcha."
      >
        <HiringForm />
      </FormShell>
      <SiteFooter />
    </>
  );
}
