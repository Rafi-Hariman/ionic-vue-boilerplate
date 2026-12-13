import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '@/stores/auth';

const mocks = vi.hoisted(() => ({
  current: { uid: 'participant' } as { uid: string } | null,
  listener: undefined as ((uid: string | null) => void) | undefined,
  restore: vi.fn(),
}));
vi.mock('@/config/runtime', () => ({ runtimeConfig: { cloud: true } }));
vi.mock('@/services/firebase', () => ({
  firebaseAuth: () => ({ currentUser: mocks.current }),
  observeFirebaseSession: (listener: (uid: string | null) => void) => {
    mocks.listener = listener;
    return vi.fn();
  },
}));
vi.mock('@/services/auth', () => ({ authService: { restoreSession: mocks.restore } }));
const participant = {
  id: 'participant',
  name: 'Peserta',
  email: 'sample@example.test',
  role: 'respondent',
  consentAt: null,
};
beforeEach(() => {
  setActivePinia(createPinia());
  mocks.current = { uid: 'participant' };
  mocks.restore.mockReset().mockResolvedValue(participant);
});
describe('Firebase session integration', () => {
  it('clears the application identity immediately after external sign out', async () => {
    const auth = useAuthStore();
    await auth.restore();
    expect(auth.user?.id).toBe('participant');
    mocks.current = null;
    mocks.listener?.(null);
    expect(auth.user).toBeNull();
    expect(auth.ready).toBe(false);
    mocks.restore.mockResolvedValue(null);
    await auth.restore();
    expect(auth.ready).toBe(true);
    expect(auth.user).toBeNull();
  });
  it('rejects a late profile response belonging to the previous account', async () => {
    let finish!: (value: typeof participant) => void;
    mocks.restore.mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    const auth = useAuthStore();
    const restore = auth.restore();
    mocks.current = { uid: 'another-participant' };
    mocks.listener?.('another-participant');
    finish(participant);
    await expect(restore).rejects.toThrow('Akun berubah');
    expect(auth.user).toBeNull();
    expect(auth.ready).toBe(false);
  });
});
