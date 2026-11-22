import { describe, it, expect, afterEach, vi } from 'vitest';
import { isFakeBackend } from '@/lib/env';

afterEach(() => vi.unstubAllEnvs());

describe('isFakeBackend', () => {
  it('activo en tests', () => {
    vi.stubEnv('E2E_FAKE_BACKEND', '1');
    vi.stubEnv('VERCEL_ENV', '');
    expect(isFakeBackend()).toBe(true);
  });
  it('nunca en producción de Vercel aunque la variable esté puesta', () => {
    vi.stubEnv('E2E_FAKE_BACKEND', '1');
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(isFakeBackend()).toBe(false);
  });
  it('apagado por defecto', () => {
    vi.stubEnv('E2E_FAKE_BACKEND', '');
    expect(isFakeBackend()).toBe(false);
  });
});
