import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { useMaterialsStore } from './materials';
import { useSurveysStore } from './surveys';

import { authService } from '@/services/auth';
import type { LoginInput, RegisterInput, User } from '@/types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const ready = ref(false);
  const loading = ref(false);
  const error = ref('');
  let pending: Promise<void> | null = null;
  const isAuthenticated = computed(() => user.value !== null);

  async function run(action: () => Promise<User | null>): Promise<void> {
    if (pending) throw new Error('Permintaan autentikasi sedang berjalan.');
    loading.value = true;
    error.value = '';
    pending = (async () => {
      try {
        const nextUser = await action();
        if (nextUser?.id !== user.value?.id) {
          useMaterialsStore().reset();
          useSurveysStore().reset();
        }
        user.value = nextUser;
        ready.value = true;
      } catch (cause) {
        error.value = cause instanceof Error ? cause.message : 'Autentikasi gagal.';
        throw cause;
      } finally {
        loading.value = false;
      }
    })();
    try {
      await pending;
    } finally {
      pending = null;
    }
  }

  async function restore(): Promise<void> {
    if (pending) await pending;
    if (!ready.value) await run(() => authService.restoreSession());
  }
  function loginPresentation(email: string): Promise<void> {
    return run(() => authService.loginPresentation(email));
  }
  function login(input: LoginInput): Promise<void> {
    return run(() => authService.login(input));
  }
  async function register(input: RegisterInput): Promise<User> {
    let registered: User | null = null;
    await run(async () => {
      registered = await authService.register(input);
      return user.value;
    });
    if (!registered) throw new Error('Pendaftaran gagal.');
    return registered;
  }
  function logout(): Promise<void> {
    return run(async () => {
      await authService.logout();
      return null;
    });
  }
  return { user, ready, loading, error, isAuthenticated, restore, login, loginPresentation, register, logout };
});
