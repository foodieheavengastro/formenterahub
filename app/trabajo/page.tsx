import type { Metadata } from "next";
import { FormShell } from "@/components/fields";
import { SiteFooter } from "@/components/SiteFooter";
import { CandidateForm } from "./CandidateForm";
import { JobsKit } from "@/components/island/JobsKit";

export const metadata: Metadata = {
  title: "Busco trabajo en Formentera",
  description: "Trabajo en Formentera: deja tu perfil para la bolsa que estamos preparando.",
};

export default function Trabajo() {
  return (
    <>
      <FormShell
        title="Busco trabajo en Formentera"
        intro="Estamos preparando la bolsa de trabajo. Déjanos tu perfil y te contactaremos cuando esté en marcha."
      >
        <CandidateForm />
      </FormShell>
      <JobsKit />
      <SiteFooter />
    </>
  );
}
