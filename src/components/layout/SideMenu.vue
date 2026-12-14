<template>
  <IonMenu
    class="side-menu"
    :class="{ 'side-menu--admin': role === 'admin' }"
    :content-id="contentId"
    :menu-id="`${role}-menu`"
    :swipe-gesture="false"
    type="reveal"
  >
    <IonContent>
      <aside class="side-content" :class="{ 'side-content--admin': role === 'admin' }" aria-label="Sidebar">
        <header>
          <p class="brand tamara-brand">
            <img :src="appConfig.icon" alt="" width="44" height="44" />
            <span>{{ appConfig.name }}</span>
          </p>
          <p>{{ role === 'admin' ? 'Administrasi' : 'Ruang responden' }}</p>
        </header>
        <nav aria-label="Navigasi utama" class="menu-main">
          <RouterLink
            v-for="item in mainItems"
            :key="item.id"
            :to="item.path"
            :class="{ active: isNavigationActive(route.path, item) }"
            :aria-current="isNavigationActive(route.path, item) ? 'page' : undefined"
          >
            <IonIcon
              :icon="isNavigationActive(route.path, item) ? item.icon : item.outlineIcon"
              aria-hidden="true"
            /><span>{{ item.label }}</span>
          </RouterLink>
          <template v-if="role === 'respondent'"
            ><RouterLink
              v-for="entry in learningLinks"
              :key="entry.path"
              :to="entry.path"
              :class="{ active: route.path === entry.path }"
              :aria-current="route.path === entry.path ? 'page' : undefined"
              >{{ entry.label }}</RouterLink
            ></template
          >
        </nav>
        <div class="menu-bottom">
          <nav v-if="profile" aria-label="Akun">
            <RouterLink
              :to="profile.path"
              :class="{ active: isNavigationActive(route.path, profile) }"
              :aria-current="isNavigationActive(route.path, profile) ? 'page' : undefined"
            >
              <IonIcon
                :icon="isNavigationActive(route.path, profile) ? profile.icon : profile.outlineIcon"
                aria-hidden="true"
              /><span>{{ profile.label }}</span>
            </RouterLink>
          </nav>
          <LogoutButton />
        </div>
      </aside>
    </IonContent>
  </IonMenu>
</template>
<script setup lang="ts">
import { IonContent, IonIcon, IonMenu } from '@ionic/vue';
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import LogoutButton from './LogoutButton.vue';
import { appConfig } from '@/config/app';
import { isNavigationActive, navigation } from '@/config/navigation';
import type { Role } from '@/types';
const props = defineProps<{ role: Role; contentId: string }>();
const route = useRoute();
const learningLinks = [
  { path: '/app/pretest', label: 'Pretest' },
  { path: '/app/materials/module', label: 'Modul interaktif' },
  { path: '/app/materials/video', label: 'Video' },
  { path: '/app/simulation', label: 'Simulasi AI' },
  { path: '/app/posttest', label: 'Posttest' },
];
const mainItems = computed(() => navigation[props.role].filter((item) => item.id !== 'profile'));
const profile = computed(() => navigation[props.role].find((item) => item.id === 'profile'));
</script>
<style scoped>
.side-menu {
  --width: 264px;
  --min-width: 264px;
  --max-width: 264px;
  --border: var(--app-outline);
}
ion-content {
  --background: var(--app-surface);
}
.side-content {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  background: var(--app-surface);
  padding: max(28px, env(safe-area-inset-top)) 16px max(24px, env(safe-area-inset-bottom));
}
.side-content--admin {
  padding-inline: 18px;
}
.side-content--admin header {
  padding: 0 14px 28px;
}
.side-content--admin header .brand {
  gap: 10px;
  font-size: 18px;
  letter-spacing: 0.1em;
}
.side-content--admin header .brand img {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  object-fit: cover;
}
header {
  padding: 0 16px 20px;
}
header p {
  margin: 6px 0 0;
  color: var(--app-muted);
  font-size: 14px;
  overflow-wrap: anywhere;
}
header .brand {
  color: var(--app-text);
  font-size: 22px;
  font-weight: 700;
}
nav {
  display: grid;
  gap: 4px;
}
.side-content--admin nav {
  gap: 6px;
}
a {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 8px 16px;
  border-radius: var(--app-radius-control);
  color: var(--app-muted);
  text-decoration: none;
}
a:hover,
a.active {
  color: var(--app-brand-strong);
  background: var(--app-brand-soft);
}
a.active {
  font-weight: 700;
}
ion-icon {
  flex: 0 0 22px;
  width: 22px;
  height: 22px;
}
.menu-bottom {
  display: grid;
  gap: 4px;
  margin-top: auto;
  padding-top: 32px;
}
.menu-bottom :deep(.logout-control button) {
  margin-inline-start: 0;
}
.side-content--admin .menu-bottom :deep(.logout-control button) {
  width: 100%;
  min-height: 48px;
  padding: 10px 14px;
  border-radius: 10px;
  color: var(--app-muted);
  background: var(--app-surface);
}
.side-content--admin .menu-bottom :deep(.logout-control button:hover) {
  color: var(--app-brand);
  background: var(--app-canvas);
}
@media (max-width: 991px) {
  .side-menu {
    display: none;
  }
}
@media (max-width: 1199px) {
  .side-menu--admin {
    display: none;
  }
}
</style>
