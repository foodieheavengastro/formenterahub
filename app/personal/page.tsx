import { FormShell } from "@/components/fields";
import { SiteFooter } from "@/components/SiteFooter";
import { HiringForm } from "./HiringForm";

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
