import { describe, it, expect, vi, afterEach } from 'vitest';
import { notifyFounder } from '@/lib/notify';

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('notifyFounder', () => {
  it('usa un timeout para no dejar colgado el formulario', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test');
    vi.stubEnv('FOUNDER_EMAIL', 'a@example.com');
    vi.stubEnv('E2E_FAKE_BACKEND', '');
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await notifyFounder('trabajo', 'x');
    const init = (fetchMock.mock.calls[0] as unknown[])[1] as RequestInit;
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });
  it('si Resend falla no lanza', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test');
    vi.stubEnv('FOUNDER_EMAIL', 'a@example.com');
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('timeout'); }));
    await expect(notifyFounder('trabajo', 'x')).resolves.toBeUndefined();
  });
});
