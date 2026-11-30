import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('next/navigation', () => ({
  redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); },
}));
vi.mock('@/lib/submissions', () => ({
  saveCandidate: vi.fn(async () => {}),
  saveHiringRequest: vi.fn(async () => {}),
  saveBusinessLead: vi.fn(async () => {}),
  saveEventSubmission: vi.fn(async () => {}),
}));
vi.mock('@/lib/notify', () => ({ notifyFounder: vi.fn(async () => {}) }));

import { submitCandidate, submitHiring, submitBusinessLead, submitEvent, type FormState } from '@/app/actions';
import { saveCandidate, saveHiringRequest, saveBusinessLead, saveEventSubmission } from '@/lib/submissions';
import { notifyFounder } from '@/lib/notify';

const idle: FormState = { status: 'idle' };

function fd(entries: Record<string, string | string[] | File>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(entries)) {
    if (Array.isArray(v)) v.forEach((x) => f.append(k, x));
    else f.append(k, v);
  }
  return f;
}
const candidate = () => fd({
  name: 'Ana López', email: 'ana@example.com', phone: '600111222', roles: ['Camarero/a', 'Barra'],
  languages: ['Castellano'], experience: '2 temporadas', availableFrom: '2027-04-01', fullSeason: 'si',
  housing: 'busco', consent: 'on', website: '',
});
const hiring = () => fd({
  businessName: 'Chiringuito Sol', contactName: 'Pep', phone: '971000000', email: 'pep@example.com',
  businessType: 'Chiringuito', rolesNeeded: ['Barra'], headcount: '2', startDate: '2027-05-01',
  offersHousing: 'no', notes: '', consent: 'on', website: '',
});
const lead = () => fd({
  businessName: 'Motos Sa Savina', contactName: 'Laura', phone: '+39 333 1234567', email: 'l@example.com',
  businessType: 'Tienda', webOrInstagram: '', interests: ['Ficha destacada'], message: '', consent: 'on', website: '',
});

const event = () => fd({
  eventName: 'Concierto de Nadal', eventDate: '2026-12-19', startTime: '20:30', place: 'Plaza de Sant Francesc',
  description: 'Concierto gratuito de villancicos con el coro del pueblo.', link: '', contactName: 'Marga',
  phone: '600222333', email: 'marga@example.com', consent: 'on', website: '',
});

async function run(p: Promise<FormState>): Promise<FormState | string> {
  try { return await p; } catch (e) {
    const m = (e as Error).message;
    if (m.startsWith('REDIRECT:')) return m.slice(9);
    throw e;
  }
}

beforeEach(() => vi.clearAllMocks());

describe('submitCandidate', () => {
  it('guarda y redirige a gracias', async () => {
    expect(await run(submitCandidate(idle, candidate()))).toBe('/gracias?tipo=trabajo');
    expect(saveCandidate).toHaveBeenCalledTimes(1);
    const [input] = vi.mocked(saveCandidate).mock.calls[0];
    expect(input.roles).toEqual(['Camarero/a', 'Barra']);
    expect(input.fullSeason).toBe(true);
    expect(input.phone).toBe('+34600111222');
  });
  it('honeypot relleno: no guarda pero redirige', async () => {
    const f = candidate(); f.set('website', 'http://spam');
    expect(await run(submitCandidate(idle, f))).toBe('/gracias?tipo=trabajo');
    expect(saveCandidate).not.toHaveBeenCalled();
  });
  it('fallo de BD: mensaje de error y conserva valores', async () => {
    vi.mocked(saveCandidate).mockRejectedValueOnce(new Error('db down'));
    const r = await run(submitCandidate(idle, candidate())) as FormState;
    expect(r.status).toBe('error');
    expect(r.message).toBe('No se ha podido enviar, inténtalo de nuevo');
    expect(r.values?.name).toBe('Ana López');
    expect(r.values?.roles).toEqual(['Camarero/a', 'Barra']);
  });
  it('fallo del email: igualmente redirige', async () => {
    vi.mocked(notifyFounder).mockRejectedValueOnce(new Error('resend down'));
    expect(await run(submitCandidate(idle, candidate()))).toBe('/gracias?tipo=trabajo');
    expect(saveCandidate).toHaveBeenCalledTimes(1);
  });
  it('CV de 5 MB: error en campo cv y no guarda', async () => {
    const f = candidate();
    f.set('cv', new File([new Uint8Array(5 * 1024 * 1024)], 'cv.pdf', { type: 'application/pdf' }));
    const r = await run(submitCandidate(idle, f)) as FormState;
    expect(r.errors?.cv).toBe('El CV no puede superar 4 MB');
    expect(saveCandidate).not.toHaveBeenCalled();
  });
  it('sin consentimiento: error en consent', async () => {
    const f = candidate(); f.delete('consent');
    const r = await run(submitCandidate(idle, f)) as FormState;
    expect(r.errors?.consent).toBe('Tienes que aceptar la política de privacidad');
  });
  it('mismo email dos veces: guarda ambas', async () => {
    await run(submitCandidate(idle, candidate()));
    await run(submitCandidate(idle, candidate()));
    expect(saveCandidate).toHaveBeenCalledTimes(2);
  });
});

describe('submitHiring', () => {
  it('guarda y redirige', async () => {
    expect(await run(submitHiring(idle, hiring()))).toBe('/gracias?tipo=personal');
    expect(vi.mocked(saveHiringRequest).mock.calls[0][0].headcount).toBe(2);
  });
  it('fallo de BD: error', async () => {
    vi.mocked(saveHiringRequest).mockRejectedValueOnce(new Error('x'));
    expect((await run(submitHiring(idle, hiring())) as FormState).status).toBe('error');
  });
});

describe('submitBusinessLead', () => {
  it('guarda y redirige', async () => {
    expect(await run(submitBusinessLead(idle, lead()))).toBe('/gracias?tipo=negocio');
    expect(saveBusinessLead).toHaveBeenCalledTimes(1);
  });
  it('fallo de BD: error', async () => {
    vi.mocked(saveBusinessLead).mockRejectedValueOnce(new Error('x'));
    expect((await run(submitBusinessLead(idle, lead())) as FormState).status).toBe('error');
  });
});

describe('conservar estado tras error', () => {
  it('conserva el consentimiento marcado', async () => {
    const f = candidate(); f.set('email', 'no-es-email');
    const r = await run(submitCandidate(idle, f)) as FormState;
    expect(r.values?.consent).toBe('on');
  });
  it('marca que había CV para pedir que se vuelva a adjuntar', async () => {
    const f = candidate(); f.set('email', 'no-es-email');
    f.set('cv', new File([new Uint8Array(10)], 'cv.pdf', { type: 'application/pdf' }));
    const r = await run(submitCandidate(idle, f)) as FormState;
    expect(r.values?.hadCv).toBe(true);
  });
});

describe('submitEvent', () => {
  it('guarda el evento para revisarlo y redirige a gracias', async () => {
    expect(await run(submitEvent(idle, event()))).toBe('/gracias?tipo=evento');
    expect(saveEventSubmission).toHaveBeenCalledTimes(1);
    const [input] = vi.mocked(saveEventSubmission).mock.calls[0];
    expect(input.eventName).toBe('Concierto de Nadal');
    expect(input.startTime).toBe('20:30');
    expect(input.phone).toBe('+34600222333');
  });
  it('avisa por email de que hay un evento pendiente', async () => {
    await run(submitEvent(idle, event()));
    expect(notifyFounder).toHaveBeenCalledWith('evento', expect.stringContaining('Pendiente de revisar'));
  });
  it('la hora es opcional', async () => {
    const f = event(); f.set('startTime', '');
    expect(await run(submitEvent(idle, f))).toBe('/gracias?tipo=evento');
    expect(vi.mocked(saveEventSubmission).mock.calls[0][0].startTime).toBe('');
  });
  it('sin fecha ni lugar: errores en esos campos y no guarda', async () => {
    const f = event(); f.set('eventDate', ''); f.set('place', '');
    const r = await run(submitEvent(idle, f)) as FormState;
    expect(r.errors?.eventDate).toBe('Elige una fecha');
    expect(r.errors?.place).toBe('Escribe el lugar');
    expect(saveEventSubmission).not.toHaveBeenCalled();
  });
  it('hora mal escrita: error en la hora', async () => {
    const f = event(); f.set('startTime', '25:00');
    const r = await run(submitEvent(idle, f)) as FormState;
    expect(r.errors?.startTime).toBe('Escribe la hora como 18:30');
  });
  it('honeypot relleno: no guarda pero redirige', async () => {
    const f = event(); f.set('website', 'http://spam');
    expect(await run(submitEvent(idle, f))).toBe('/gracias?tipo=evento');
    expect(saveEventSubmission).not.toHaveBeenCalled();
  });
  it('fallo de BD: error y conserva lo escrito', async () => {
    vi.mocked(saveEventSubmission).mockRejectedValueOnce(new Error('x'));
    const r = await run(submitEvent(idle, event())) as FormState;
    expect(r.status).toBe('error');
    expect(r.values?.eventName).toBe('Concierto de Nadal');
  });
});
