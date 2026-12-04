import { afterEach, expect, test, vi } from 'vitest';
import { api } from './api.ts';

afterEach(() => vi.unstubAllGlobals());

test('a late 401 cannot redirect a visitor who has left the login page', async () => {
  const current = { pathname: '/login', assign: vi.fn() };
  vi.stubGlobal('location', current);
  vi.stubGlobal('fetch', async () => {
    current.pathname = '/';
    return new Response(null, { status: 401 });
  });

  await expect(api('GET', '/api/me')).rejects.toMatchObject({ status: 401 });
  expect(current.assign).not.toHaveBeenCalled();
});
