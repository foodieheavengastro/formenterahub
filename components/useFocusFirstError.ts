"use client";

import { useEffect, type RefObject } from "react";

/**
 * Tras un envío con errores, lleva el foco al primer campo marcado (`aria-invalid`).
 * El formulario se vuelve a montar con cada respuesta (`key`), así que sin esto el foco se perdía
 * y quien usa lector de pantalla o teclado no sabía dónde estaba el error (WCAG 2.4.3, 3.3.1).
 */
export function useFocusFirstError(form: RefObject<HTMLFormElement | null>, errors: Record<string, string> | undefined) {
  useEffect(() => {
    if (!errors || Object.keys(errors).length === 0) return;
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [form, errors]);
}
