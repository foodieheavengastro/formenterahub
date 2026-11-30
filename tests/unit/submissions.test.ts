import { describe, it, expect, vi, beforeEach } from 'vitest';

const upload = vi.fn(async () => ({ error: null }));
const remove = vi.fn(async () => ({ error: null }));
const insert = vi.fn(async () => ({ error: { message: 'db down' } }));
vi.mock('@/lib/supabase', () => ({
  getSupabase: () => ({
    from: () => ({ insert }),
    storage: { from: () => ({ upload, remove }) },
  }),
}));

import { saveCandidate, saveEventSubmission } from '@/lib/submissions';
import { candidateSchema, eventSubmissionSchema } from '@/lib/schemas';

const input = candidateSchema.parse({
  name: 'Ana López', email: 'ana@example.com', phone: '600111222', roles: ['Barra'], languages: ['Castellano'],
  experience: '', availableFrom: '2027-04-01', fullSeason: true, housing: 'busco', consent: true,
});

beforeEach(() => vi.clearAllMocks());

describe('saveCandidate', () => {
  it('si falla el insert, borra el CV subido y relanza el error', async () => {
    const cv = new File([new Uint8Array(10)], 'mi cv.pdf', { type: 'application/pdf' });
    await expect(saveCandidate(input, cv)).rejects.toThrow('db down');
    expect(upload).toHaveBeenCalledTimes(1);
    const uploadedPath = (upload.mock.calls[0] as unknown[])[0];
    expect(remove).toHaveBeenCalledWith([uploadedPath]);
  });
});

describe('uploadCv', () => {
  it('sube el archivo con el tipo deducido de la extensión aunque el navegador mande uno genérico', async () => {
    insert.mockResolvedValueOnce({ error: null } as never);
    const cv = new File([new Uint8Array(10)], 'cv.docx', { type: 'application/octet-stream' });
    await saveCandidate(input, cv);
    const body = (upload.mock.calls[0] as unknown[])[1] as Blob;
    expect(body.type).toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  });
});

describe('saveEventSubmission', () => {
  it('guarda en event_submissions sin marcar estado: la tabla lo pone como pendiente', async () => {
    insert.mockResolvedValueOnce({ error: null } as never);
    const ev = eventSubmissionSchema.parse({
      eventName: 'Mercadillo solidario', eventDate: '2026-12-20', startTime: '', place: 'Sant Ferran',
      description: 'Ropa y juguetes de segunda mano a beneficio de Cáritas.', contactName: 'Toni',
      phone: '600333444', email: 't@example.com', consent: true,
    });
    await saveEventSubmission(ev);
    const row = (insert.mock.calls[0] as unknown[])[0] as Record<string, unknown>;
    expect(row.event_name).toBe('Mercadillo solidario');
    expect(row.start_time).toBeNull();
    expect(row).not.toHaveProperty('status');
  });
});
