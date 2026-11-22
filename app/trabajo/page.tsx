import { FormShell } from "@/components/fields";
import { SiteFooter } from "@/components/SiteFooter";
import { CandidateForm } from "./CandidateForm";

export default function Trabajo() {
  return (
    <>
      <FormShell
        title="Busco trabajo en Formentera"
        intro="Déjanos tu perfil y te avisaremos cuando haya puestos que encajen contigo."
      >
        <CandidateForm />
      </FormShell>
      <SiteFooter />
    </>
  );
}
