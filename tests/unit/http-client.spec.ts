import { afterEach, describe, expect, it, vi } from 'vitest';

import { createHttpClient, type HttpSession } from '@/services/core/http';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});
function setup() {
  let session: HttpSession | null = { uid: 'user-a', getIdToken: vi.fn().mockResolvedValue('test-token') };
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => Response.json({ data: { ok: true } }));
  const client = createHttpClient({ endpoint: '/api/tamara', session: () => session, fetch: fetcher });
  return {
    client,
    fetcher,
    user: session!,
    setSession: (value: HttpSession | null) => {
      session = value;
    },
  };
}
describe('authenticated HTTP client', () => {
  it('uses methods, encodes query and snapshots payload before token resolution', async () => {
    const { client, fetcher } = setup();
    await client.get('admin/participants', { query: { cursor: 'a+b /', unused: null } });
    const [url, init] = fetcher.mock.calls[0]!;
    expect(new URL(String(url), 'https://example.test').searchParams.get('cursor')).toBe('a+b /');
    expect(init).toMatchObject({
      method: 'GET',
      body: undefined,
      cache: 'no-store',
      redirect: 'error',
      headers: { Authorization: 'Bearer test-token' },
    });
    const input = { value: 'original' };
    const pending = client.put('admin/schedule', input);
    input.value = 'mutated';
    await pending;
    expect(fetcher.mock.calls[1]![1]).toMatchObject({ method: 'PUT', body: '{"value":"original"}' });
    await client.post('profile', {});
    expect(fetcher.mock.calls[2]![1]?.method).toBe('POST');
    fetcher.mockResolvedValue(new Response(null, { status: 204 }));
    await expect(client.delete('future-resource')).resolves.toBeUndefined();
    expect(fetcher.mock.calls[3]![1]?.method).toBe('DELETE');
  });
  it('rejects missing sessions and account changes before sending or after receiving', async () => {
    const { client, fetcher, user, setSession } = setup();
    setSession(null);
    await expect(client.get('learning')).rejects.toMatchObject({ status: 401 });
    expect(fetcher).not.toHaveBeenCalled();
    setSession(user);
    vi.mocked(user.getIdToken).mockImplementation(async () => {
      setSession(null);
      return 'token';
    });
    await expect(client.get('learning')).rejects.toMatchObject({ code: 'SESSION_CHANGED' });
    expect(fetcher).not.toHaveBeenCalled();
    setSession(user);
    vi.mocked(user.getIdToken).mockResolvedValue('token');
    fetcher.mockImplementation(async () => {
      setSession(null);
      return Response.json({ data: {} });
    });
    await expect(client.get('learning')).rejects.toMatchObject({ code: 'SESSION_CHANGED' });
  });
  it('preserves backend errors and never retries failed writes', async () => {
    const { client, fetcher } = setup();
    fetcher.mockResolvedValue(Response.json({ error: 'Jadwal berubah.', code: 'SCHEDULE_CONFLICT' }, { status: 409 }));
    await expect(client.put('admin/schedule', {})).rejects.toMatchObject({
      status: 409,
      code: 'SCHEDULE_CONFLICT',
      message: 'Jadwal berubah.',
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    fetcher.mockResolvedValue(new Response('<html>failure</html>', { status: 502 }));
    await expect(client.get('learning')).rejects.toMatchObject({ status: 502 });
    fetcher.mockResolvedValue(Response.json({ missing: true }));
    await expect(client.get('learning')).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    fetcher.mockRejectedValue(new TypeError('network'));
    await expect(client.post('profile', {})).rejects.toMatchObject({ status: 0 });
  });
  it('cancels requests and enforces timeout even if token acquisition hangs', async () => {
    const { client, fetcher, user } = setup();
    const controller = new AbortController();
    controller.abort();
    await expect(client.get('learning', { signal: controller.signal })).rejects.toMatchObject({ code: 'ABORTED' });
    expect(fetcher).not.toHaveBeenCalled();
    vi.useFakeTimers();
    vi.mocked(user.getIdToken).mockReturnValue(new Promise(() => undefined));
    const pending = expect(client.get('learning', { timeoutMs: 10 })).rejects.toMatchObject({ code: 'TIMEOUT' });
    await vi.advanceTimersByTimeAsync(11);
    await pending;
  });
  it('keeps the deadline active while reading a stalled body and rejects arbitrary origins', async () => {
    vi.useFakeTimers();
    const { client, fetcher } = setup();
    fetcher.mockResolvedValue({ status: 200, ok: true, json: () => new Promise(() => undefined) } as Response);
    const pending = expect(client.get('learning', { timeoutMs: 10 })).rejects.toMatchObject({ code: 'TIMEOUT' });
    await vi.advanceTimersByTimeAsync(11);
    await pending;
    expect(() => createHttpClient({ endpoint: 'https://other.test/api', session: () => null })).toThrow();
    await expect(client.get('learning', { query: { resource: 'profile' } })).rejects.toMatchObject({ status: 400 });
  });
});
