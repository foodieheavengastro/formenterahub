import { describe, it, expect } from 'vitest';
import { candidateSchema, hiringSchema, businessLeadSchema, validateCvFile } from '@/lib/schemas';

const validCandidate = {
  name: 'Ana López', email: 'ana@example.com', phone: '600 111 222',
  roles: ['Camarero/a'], languages: ['Castellano', 'Inglés'], experience: '',
  availableFrom: '2027-04-01', fullSeason: true, housing: 'busco', consent: true,
};
const validHiring = {
  businessName: 'Chiringuito Sol', contactName: 'Pep', phone: '+34 971 000 000', email: 'pep@example.com',
  businessType: 'Chiringuito', rolesNeeded: ['Barra'], headcount: 2, startDate: '2027-05-01',
  offersHousing: false, notes: '', consent: true,
};
const validLead = {
  businessName: 'Motos Sa Savina', contactName: 'Laura', phone: '+39 333 1234567', email: 'l@example.com',
  businessType: 'Alquiler (motos, coches, barcos)', webOrInstagram: '@motos', interests: ['Aparecer en el mapa'],
  message: '', consent: true,
};
function fakeFile(name: string, type: string, size: number): File {
  return new File([new Uint8Array(size)], name, { type });
}

describe('candidateSchema', () => {
  it('acepta un candidato válido y normaliza el teléfono', () => {
    expect(candidateSchema.parse(validCandidate).phone).toBe('+34600111222');
  });
  it('exige consentimiento', () => {
    expect(candidateSchema.safeParse({ ...validCandidate, consent: false }).success).toBe(false);
  });
  it('exige al menos un puesto', () => {
    const r = candidateSchema.safeParse({ ...validCandidate, roles: [] });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe('Elige al menos un puesto');
  });
  it('rechaza teléfono inválido con mensaje en castellano', () => {
    const r = candidateSchema.safeParse({ ...validCandidate, phone: '12' });
    expect(r.error?.issues[0].message).toBe('Escribe un teléfono válido. Si no es español, añade el prefijo (+39, +44…)');
  });
  it('rechaza puesto que no está en la lista', () => {
    expect(candidateSchema.safeParse({ ...validCandidate, roles: ['Astronauta'] }).success).toBe(false);
  });
});

describe('hiringSchema', () => {
  it('acepta solicitud válida', () => expect(hiringSchema.safeParse(validHiring).success).toBe(true));
  it('rechaza más de 50 personas', () =>
    expect(hiringSchema.safeParse({ ...validHiring, headcount: 51 }).success).toBe(false));
});

describe('businessLeadSchema', () => {
  it('acepta lead válido', () => expect(businessLeadSchema.safeParse(validLead).success).toBe(true));
  it('exige al menos un interés', () =>
    expect(businessLeadSchema.safeParse({ ...validLead, interests: [] }).success).toBe(false));
});

describe('validateCvFile', () => {
  it('sin CV es válido', () => expect(validateCvFile(null)).toEqual({ ok: true }));
  it('archivo vacío cuenta como sin CV', () => expect(validateCvFile(fakeFile('', 'application/octet-stream', 0))).toEqual({ ok: true }));
  it('PDF pequeño es válido', () => expect(validateCvFile(fakeFile('cv.pdf', 'application/pdf', 1000))).toEqual({ ok: true }));
  it('rechaza más de 4 MB', () =>
    expect(validateCvFile(fakeFile('cv.pdf', 'application/pdf', 5 * 1024 * 1024))).toEqual({ ok: false, error: 'El CV no puede superar 4 MB' }));
  it('rechaza ejecutable', () =>
    expect(validateCvFile(fakeFile('cv.exe', 'application/x-msdownload', 1000))).toEqual({ ok: false, error: 'Formato no permitido. Usa PDF, Word o imagen' }));
});

describe('mensajes en castellano', () => {
  it('número de personas decimal', () => {
    const r = hiringSchema.safeParse({ ...validHiring, headcount: 2.5 });
    expect(r.error?.issues[0].message).toBe('Escribe un número entero');
  });
  it('número de personas vacío', () => {
    const r = hiringSchema.safeParse({ ...validHiring, headcount: Number('') === 0 ? NaN : NaN });
    expect(r.error?.issues[0].message).toBe('Escribe cuántas personas necesitas');
  });
});

describe('cvContentType', () => {
  it('deduce el tipo por la extensión, no por el navegador', async () => {
    const { cvContentType } = await import('@/lib/schemas');
    expect(cvContentType('mi cv.PDF')).toBe('application/pdf');
    expect(cvContentType('cv.docx')).toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    expect(cvContentType('foto.jpg')).toBe('image/jpeg');
  });
});
