/** Modo de pruebas (sin base de datos ni emails). Nunca se activa en producción de Vercel. */
export function isFakeBackend(): boolean {
  return process.env.E2E_FAKE_BACKEND === "1" && process.env.VERCEL_ENV !== "production";
}
