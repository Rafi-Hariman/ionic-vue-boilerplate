import { defineStore } from 'pinia';
import { computed, ref, onScopeDispose } from 'vue';

import { useMaterialsStore } from './materials';
import { useSurveysStore } from './surveys';

import { runtimeConfig } from '@/config/runtime';
import { authService } from '@/services/auth';
import { firebaseAuth, observeFirebaseSession } from '@/services/firebase';
import type { LoginInput, RegisterInput, Role, User } from '@/types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const ready = ref(false);
  const loading = ref(false);
  const error = ref('');
  let pending: Promise<void> | null = null;
  let unsubscribe: (() => void) | undefined;
  onScopeDispose(() => unsubscribe?.());
  const isAuthenticated = computed(() => user.value !== null);
  function enterDesignPreview(role: Role): void {
    if (!runtimeConfig.designPreview) return;
    user.value = {
      id: `design-${role}`,
      name: role === 'admin' ? 'Admin Preview' : 'Peserta Preview',
      email: `${role}@example.test`,
      role,
      consentAt: null,
    };
    ready.value = true;
  }

  async function run(action: () => Promise<User | null>): Promise<void> {
    if (pending) throw new Error('Permintaan autentikasi sedang berjalan.');
    loading.value = true;
    error.value = '';
    pending = (async () => {
      try {
        const nextUser = await action();
        if (runtimeConfig.cloud && (firebaseAuth().currentUser?.uid ?? null) !== (nextUser?.id ?? null))
          throw new Error('Akun berubah. Silakan masuk kembali.');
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
    if (runtimeConfig.cloud && !unsubscribe) {
      unsubscribe = observeFirebaseSession((uid) => {
        if (uid === (user.value?.id ?? null)) return;
        user.value = null;
        ready.value = false;
        useMaterialsStore().reset();
        useSurveysStore().reset();
      });
    }
    if (pending) await pending;
    if (!ready.value) await run(() => authService.restoreSession());
  }
  function loginGoogle(redirect = false): Promise<void> {
    return run(() => authService.loginGoogle(redirect));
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
  return {
    user,
    ready,
    loading,
    error,
    isAuthenticated,
    restore,
    enterDesignPreview,
    login,
    loginGoogle,
    loginPresentation,
    register,
    logout,
  };
});
