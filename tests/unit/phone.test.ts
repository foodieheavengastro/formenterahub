import { describe, it, expect } from 'vitest';
import { normalizePhone } from '@/lib/phone';

describe('normalizePhone', () => {
  it('acepta italiano con espacios', () => expect(normalizePhone('+39 333 123 4567')).toBe('+393331234567'));
  it('asume +34 con 9 dígitos sin prefijo', () => expect(normalizePhone('971 32 12 34')).toBe('+34971321234'));
  it('acepta paréntesis y guiones', () => expect(normalizePhone('(+44) 7700-900123')).toBe('+447700900123'));
  it('acepta prefijo 00', () => expect(normalizePhone('0039 333 1234567')).toBe('+393331234567'));
  it('rechaza demasiado corto', () => expect(normalizePhone('123')).toBeNull());
  it('rechaza letras', () => expect(normalizePhone('6001abc22')).toBeNull());
});
