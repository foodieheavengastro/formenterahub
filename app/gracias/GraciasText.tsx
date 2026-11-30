"use client";

import { useSearchParams } from "next/navigation";

/** El mensaje cambia según el formulario que se ha enviado (?tipo=…). */
export function GraciasText() {
  const tipo = useSearchParams().get("tipo");
  return (
    <p className="mt-4 text-lg">
      {tipo === "evento"
        ? "Revisaremos tu evento a mano y te avisaremos cuando salga en la Agenda."
        : "Te contactaremos cuando abramos."}
    </p>
  );
}
