import type { Metadata } from "next";
import { FormShell } from "@/components/fields";
import { SiteFooter } from "@/components/SiteFooter";
import { EventForm } from "./EventForm";

export const metadata: Metadata = {
  title: "Publicar mi evento en la Agenda",
  description: "Conciertos, mercadillos, fiestas o quedadas en Formentera: mándanos tu evento y lo publicamos gratis en la Agenda tras revisarlo.",
};

export default function PublicarEvento() {
  return (
    <>
      <FormShell
        title="Publicar mi evento"
        intro="Es gratis. Lo revisamos a mano antes de que salga en la Agenda y te avisamos si falta algo."
      >
        <EventForm />
      </FormShell>
      <SiteFooter />
    </>
  );
}
