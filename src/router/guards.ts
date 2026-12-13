import type { Pinia } from 'pinia';
import { watch } from 'vue';
import type { Router } from 'vue-router';

import { appConfig } from '@/config/app';
import { runtimeConfig } from '@/config/runtime';
import { prepareDesignPreview } from '@/services/learning';
import { useAuthStore } from '@/stores/auth';
import type { Role } from '@/types';

declare module 'vue-router' {
  interface RouteMeta {
    guestOnly?: boolean;
    role?: Role;
    title?: string;
  }
}

export function homeForRole(role: Role): string {
  return role === 'admin' ? '/admin/overview' : '/app/home';
}

export function installGuards(router: Router, pinia: Pinia): void {
  const session = useAuthStore(pinia);
  watch(
    () => session.user,
    (user, previous) => {
      if (runtimeConfig.cloud && previous && !user && !session.ready) void router.replace('/');
    },
  );
  router.beforeEach(async (to) => {
    const auth = useAuthStore(pinia);
    if (runtimeConfig.designPreview) {
      if (to.path === '/') return '/app/home';
      auth.enterDesignPreview(to.path.startsWith('/admin') ? 'admin' : 'respondent');
      prepareDesignPreview(to.path);
      return true;
    }
    if (to.name === 'session-error') return auth.ready ? '/' : true;
    try {
      await auth.restore();
    } catch {
      return { name: 'session-error' };
    }
    if (
      runtimeConfig.cloud &&
      (to.path.startsWith('/survey/') ||
        (to.path.startsWith('/app/materials/') &&
          !['module', 'video', 'poster'].includes(String(to.path.split('/').pop()))))
    )
      return auth.user ? homeForRole(auth.user.role) : '/login';
    if (runtimeConfig.cloud && to.path === '/forgot-password') return '/login';
    if (to.path === '/') return auth.user ? homeForRole(auth.user.role) : '/login';
    if (to.meta.guestOnly && auth.user) return homeForRole(auth.user.role);
    if (to.name === 'register' && !appConfig.allowRegister) return '/login';
    if (to.meta.role) {
      if (!auth.user) return '/login';
      if (auth.user.role !== to.meta.role) return homeForRole(auth.user.role);
    }
    return true;
  });
  router.afterEach((to) => {
    document.title = to.meta.title ? `${to.meta.title} · ${appConfig.name}` : appConfig.name;
  });
}
