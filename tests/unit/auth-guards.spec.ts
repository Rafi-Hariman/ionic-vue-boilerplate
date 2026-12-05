import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';

import { appConfig } from '@/config/app';
import { installGuards } from '@/router/guards';
import { authService } from '@/services/auth';
import { demoUsers } from '@/services/mock/seed';
import { useAuthStore } from '@/stores/auth';

function setup() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const component = { template: '<div />' };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component },
      { path: '/login', component, meta: { guestOnly: true } },
      { path: '/register', name: 'register', component, meta: { guestOnly: true } },
      { path: '/app/home', component, meta: { role: 'respondent' } },
      { path: '/admin/overview', component, meta: { role: 'admin' } },
      { path: '/session-error', name: 'session-error', component },
    ],
  });
  installGuards(router, pinia);
  return { router, auth: useAuthStore(pinia) };
}

beforeEach(() => {
  vi.restoreAllMocks();
  appConfig.allowRegister = true;
});

describe('auth route guards', () => {
  it('waits for restored session before deciding role access', async () => {
    let finish!: (value: (typeof demoUsers)[number] | null) => void;
    vi.spyOn(authService, 'restoreSession').mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    const { router, auth } = setup();
    const navigation = router.push('/admin/overview');
    await vi.waitFor(() => expect(auth.loading).toBe(true));
    expect(router.currentRoute.value.path).toBe('/');
    finish(demoUsers.find((user) => user.role === 'admin')!);
    await navigation;
    expect(router.currentRoute.value.path).toBe('/admin/overview');
    expect(auth.ready).toBe(true);
  });
  it('redirects guests to login and respects registration config', async () => {
    vi.spyOn(authService, 'restoreSession').mockResolvedValue(null);
    const { router } = setup();
    await router.push('/admin/overview');
    expect(router.currentRoute.value.path).toBe('/login');
    appConfig.allowRegister = false;
    await router.push('/register');
    expect(router.currentRoute.value.path).toBe('/login');
    appConfig.allowRegister = true;
    await router.push('/register');
    expect(router.currentRoute.value.path).toBe('/register');
  });
  it.each(['admin', 'respondent'] as const)('keeps %s out of auth and the other role', async (role) => {
    vi.spyOn(authService, 'restoreSession').mockResolvedValue(demoUsers.find((user) => user.role === role)!);
    const { router } = setup();
    const home = role === 'admin' ? '/admin/overview' : '/app/home';
    await router.push('/login');
    expect(router.currentRoute.value.path).toBe(home);
    await router.push(role === 'admin' ? '/app/home' : '/admin/overview');
    expect(router.currentRoute.value.path).toBe(home);
  });
  it('exposes restoration failure and permits retry', async () => {
    vi.spyOn(authService, 'restoreSession')
      .mockRejectedValueOnce(new Error('Storage unavailable'))
      .mockResolvedValue(null);
    const { router, auth } = setup();
    await router.push('/app/home');
    expect(router.currentRoute.value.path).toBe('/session-error');
    expect(auth.ready).toBe(false);
    await auth.restore();
    await router.push('/');
    expect(router.currentRoute.value.path).toBe('/login');
  });
});
