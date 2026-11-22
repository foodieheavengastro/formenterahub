import type { Metadata } from "next";
import { FormShell } from "@/components/fields";
import { SiteFooter } from "@/components/SiteFooter";
import { CandidateForm } from "./CandidateForm";

export const metadata: Metadata = {
  title: "Busco trabajo en Formentera",
  description: "Deja tu perfil y te avisamos de ofertas de trabajo en Formentera para la temporada.",
};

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
