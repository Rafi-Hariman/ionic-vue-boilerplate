<template>
  <header class="admin-topbar">
    <nav aria-label="Breadcrumb" class="admin-breadcrumb">
      <RouterLink to="/admin/overview">Administrasi</RouterLink>
      <IonIcon :icon="chevronForward" aria-hidden="true" />
      <span :key="pageTitle" aria-current="page">{{ pageTitle }}</span>
    </nav>
    <div class="admin-account">
      <span class="admin-account__email" :title="auth.user?.email">{{ auth.user?.email }}</span>
      <span class="admin-account__initial" aria-hidden="true">{{ initial }}</span>
      <LogoutButton class="admin-topbar__logout" />
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { IonIcon } from '@ionic/vue';
import { chevronForward } from 'ionicons/icons';
import LogoutButton from './LogoutButton.vue';
import { navigation } from '@/config/navigation';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const auth = useAuthStore();
const pageTitle = computed(
  () =>
    navigation.admin.find((item) => route.path === item.path || route.path.startsWith(`${item.path}/`))?.label ??
    (typeof route.meta.title === 'string' ? route.meta.title : 'Administrasi'),
);
const initial = computed(() => auth.user?.name.trim().charAt(0).toLocaleUpperCase('id-ID') || 'A');
</script>

<style scoped>
.admin-topbar {
  display: flex;
  min-height: 64px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 24px;
  border-bottom: var(--app-outline);
  background: var(--app-surface);
}
.admin-breadcrumb,
.admin-account {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 10px;
}
.admin-breadcrumb {
  font-size: 14px;
}
.admin-breadcrumb a {
  color: var(--app-muted);
  text-decoration: none;
}
.admin-breadcrumb span {
  overflow: hidden;
  color: var(--app-text);
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.admin-breadcrumb ion-icon {
  width: 14px;
  height: 14px;
  color: var(--app-muted);
}
.admin-account__email {
  max-width: 220px;
  overflow: hidden;
  color: var(--app-muted);
  font-size: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.admin-account__initial {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border-radius: var(--app-radius-pill);
  background: var(--app-brand-soft);
  color: var(--app-brand-strong);
  font-weight: 800;
}
.admin-topbar__logout {
  display: none;
}
.admin-topbar__logout :deep(button) {
  min-height: 44px;
  margin: 0;
  padding: 8px 12px;
  border-radius: var(--app-radius-control);
}
@media (max-width: 599px) {
  .admin-topbar {
    min-height: 56px;
    gap: 8px;
    padding: 6px 12px;
  }
  .admin-breadcrumb,
  .admin-account {
    gap: 6px;
  }
  .admin-account__email {
    display: none;
  }
}
@media (max-width: 1199px) {
  .admin-topbar__logout {
    display: block;
  }
  .admin-account__initial {
    display: none;
  }
}
@media (min-width: 1200px) {
  .admin-topbar {
    padding-inline: 32px;
  }
}
</style>
