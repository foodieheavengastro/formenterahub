import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('next/cache', () => ({ cacheLife: () => {} }));
const query = {
  select: vi.fn(() => query), eq: vi.fn(() => query), gte: vi.fn(() => query), order: vi.fn(() => query),
  limit: vi.fn(async () => ({ data: [] as unknown[], error: null as null | { message: string } })),
};
const from = vi.fn(() => query);
vi.mock('@/lib/supabase', () => ({ getSupabase: () => ({ from }) }));

import { getApprovedEvents } from '@/lib/island/community-events';

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('SUPABASE_URL', 'https://x.supabase.co');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'k');
  vi.stubEnv('E2E_FAKE_BACKEND', '');
});
afterEach(() => vi.unstubAllEnvs());

describe('getApprovedEvents', () => {
  it('pide solo los aprobados y nunca los datos de contacto', async () => {
    query.limit.mockResolvedValueOnce({
      data: [{ id: '1', event_name: 'Mercadillo', event_date: '2026-12-20', start_time: null, place: 'Sant Ferran', description: 'Segunda mano solidaria.', link: '' }],
      error: null,
    });
    const events = await getApprovedEvents();
    expect(from).toHaveBeenCalledWith('event_submissions');
    expect(query.eq).toHaveBeenCalledWith('status', 'aprobado');
    const cols = (query.select.mock.calls[0] as unknown[])[0] as string;
    expect(cols).not.toMatch(/phone|email|contact/);
    expect(events.map((e) => e.name)).toEqual(['Mercadillo']);
  });
  it('si la tabla no existe o falla, la Agenda sigue sin eventos de la comunidad', async () => {
    query.limit.mockResolvedValueOnce({ data: null as never, error: { message: 'relation does not exist' } });
    await expect(getApprovedEvents()).resolves.toEqual([]);
  });
  it('en modo de pruebas no toca la base de datos', async () => {
    vi.stubEnv('E2E_FAKE_BACKEND', '1');
    await expect(getApprovedEvents()).resolves.toEqual([]);
    expect(from).not.toHaveBeenCalled();
  });
});
