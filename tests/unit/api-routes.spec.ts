import { beforeEach, describe, expect, it, vi } from 'vitest';

import handler from '../../api/tamara';
import { HttpError } from '../../server/http/errors';
import { parseLearningAction } from '../../server/http/routes';
import { readJson } from '../../server/http/validation';

const mocks = vi.hoisted(() => ({ authenticate: vi.fn(), execute: vi.fn() }));
vi.mock('../../server/auth/context', () => ({ authenticate: mocks.authenticate }));
vi.mock('../../server/services/commands', () => ({ executeCommand: mocks.execute }));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.authenticate.mockResolvedValue({ token: { uid: 'user' }, admin: false });
  mocks.execute.mockResolvedValue({ ok: true });
});
function request(resource: string, method: string, body?: unknown) {
  return new Request(`https://example.test/api/tamara?resource=${resource}`, {
    method,
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
}
describe('resource API boundary', () => {
  it('reads with GET and maps writes to their fixed business commands', async () => {
    expect((await handler.fetch(request('learning', 'GET'))).status).toBe(200);
    expect(mocks.execute.mock.calls[0]![1]).toMatchObject({ action: 'load' });
    await handler.fetch(request('admin/schedule', 'PUT', { uid: 'user', value: 'date' }));
    expect(mocks.execute.mock.calls[1]![1]).toMatchObject({ action: 'schedule', uid: 'user' });
    await handler.fetch(request('assessments/submissions', 'POST', { type: 'pretest' }));
    expect(mocks.execute.mock.calls[2]![1]).toMatchObject({ action: 'submit' });
  });
  it('blocks mismatched methods, unknown resources, and action spoofing', async () => {
    expect((await handler.fetch(request('learning', 'DELETE'))).status).toBe(405);
    expect((await handler.fetch(request('missing', 'GET'))).status).toBe(404);
    expect((await handler.fetch(request('learning/media', 'PUT', { action: 'schedule' }))).status).toBe(400);
    expect(mocks.execute).not.toHaveBeenCalled();
  });
  it('keeps POST action compatibility, requires auth and hides internal errors', async () => {
    const legacy = new Request('https://example.test/api/tamara', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"action":"profile"}',
    });
    expect((await handler.fetch(legacy)).status).toBe(200);
    expect(mocks.execute.mock.calls[0]![2]).toBe(true);
    mocks.authenticate.mockRejectedValue(new HttpError(401, 'Sesi berakhir.'));
    expect((await handler.fetch(request('learning', 'GET'))).status).toBe(401);
    mocks.authenticate.mockRejectedValue(new Error('secret credential'));
    const response = await handler.fetch(request('learning', 'GET'));
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(await response.text()).not.toContain('secret credential');
  });
  it('rejects invalid JSON, arrays, content types, oversized streamed bodies and duplicate resources', async () => {
    for (const body of ['{', '[]', 'null']) {
      await expect(
        readJson(
          new Request('https://example.test', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body }),
        ),
      ).rejects.toMatchObject({ status: 400 });
    }
    await expect(readJson(new Request('https://example.test', { method: 'POST', body: '{}' }))).rejects.toMatchObject({
      status: 415,
    });
    await expect(
      readJson(
        new Request('https://example.test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: 'a'.repeat(24001) }),
        }),
      ),
    ).rejects.toMatchObject({ status: 413 });
    expect(
      (await handler.fetch(new Request('https://example.test/api/tamara?resource=learning&resource=profile'))).status,
    ).toBe(400);
  });
  it('rejects invalid domain commands before mutation', () => {
    expect(() => parseLearningAction({ action: 'unrecognized' })).toThrow();
    expect(() => parseLearningAction({ action: 'answer', type: 'other' })).toThrow();
    expect(() => parseLearningAction({ action: 'complete', kind: 'module', confirmed: true })).toThrow();
    expect(parseLearningAction({ action: 'complete', kind: 'video', confirmed: true })).toEqual({
      action: 'complete',
      kind: 'video',
      confirmed: true,
    });
  });
});
