<template>
  <IonTabBar slot="bottom" class="bottom-tabs" :class="{ 'admin-tabs': role === 'admin' }" aria-label="Navigasi utama">
    <IonTabButton
      v-for="item in navigation[role]"
      :key="item.id"
      :tab="item.id"
      :href="item.path"
      :aria-current="isNavigationActive(route.path, item) ? 'page' : undefined"
    >
      <span class="tab-icon" :class="{ active: isNavigationActive(route.path, item) }">
        <IonIcon :icon="isNavigationActive(route.path, item) ? item.icon : item.outlineIcon" aria-hidden="true" />
      </span>
      <IonLabel>{{ item.label }}</IonLabel>
    </IonTabButton>
  </IonTabBar>
</template>
<script setup lang="ts">
import { IonIcon, IonLabel, IonTabBar, IonTabButton } from '@ionic/vue';
import { useRoute } from 'vue-router';
import { isNavigationActive, navigation } from '@/config/navigation';
import type { Role } from '@/types';
defineProps<{ role: Role }>();
const route = useRoute();
</script>
<style scoped>
.bottom-tabs {
  --background: var(--app-surface);
  --border: var(--app-outline);
  height: calc(64px + var(--ion-safe-area-bottom, 0px));
  padding-bottom: var(--ion-safe-area-bottom, 0px);
  border-radius: 0;
  box-shadow: none;
}
ion-tab-button {
  --color: var(--app-muted);
  --color-selected: var(--app-brand-strong);
  --background: var(--app-surface);
  min-width: 0;
  min-height: 64px;
  max-width: none;
  font-size: 12px;
  letter-spacing: 0;
}
.tab-icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 28px;
  margin-bottom: 2px;
  border-radius: var(--app-radius-pill);
}
.tab-icon.active {
  background: var(--app-brand-soft);
  color: var(--app-brand-strong);
}
ion-icon {
  width: 22px;
  height: 22px;
}
@media (min-width: 992px) {
  .bottom-tabs:not(.admin-tabs) {
    display: none;
  }
}
@media (min-width: 1200px) {
  .bottom-tabs {
    display: none;
  }
}
</style>
