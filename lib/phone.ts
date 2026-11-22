/** Normaliza un teléfono a "+<dígitos>". Asume +34 si son 9 dígitos sin prefijo. */
export function normalizePhone(raw: string): string | null {
  let s = raw.trim().replace(/[\s\-().]/g, "");
  if (s.startsWith("00")) s = "+" + s.slice(2);
  if (!/^\+?\d+$/.test(s)) return null;
  if (!s.startsWith("+")) {
    if (s.length !== 9) return null;
    s = "+34" + s;
  }
  const digits = s.length - 1;
  return digits >= 9 && digits <= 15 ? s : null;
}
