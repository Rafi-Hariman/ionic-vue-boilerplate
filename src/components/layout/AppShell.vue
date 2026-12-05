<template>
  <IonPage :class="['app-shell', `app-shell-${role}`]">
    <IonSplitPane :content-id="contentId" when="lg">
      <SideMenu :role="role" :content-id="contentId" />
      <div :id="contentId" class="shell-content">
        <IonTabs>
          <IonRouterOutlet />
          <BottomTabs :role="role" />
        </IonTabs>
      </div>
    </IonSplitPane>
  </IonPage>
</template>
<script setup lang="ts">
import { IonPage, IonRouterOutlet, IonSplitPane, IonTabs } from '@ionic/vue';
import BottomTabs from './BottomTabs.vue';
import SideMenu from './SideMenu.vue';
import type { Role } from '@/types';
const props = defineProps<{ role: Role }>();
const contentId = `${props.role}-content`;
</script>
<style>
.app-shell ion-split-pane {
  --side-width: 264px;
  --side-min-width: 264px;
  --side-max-width: 264px;
}
.app-shell .shell-content {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 100%;
}
.app-shell .session-page {
  max-width: 720px;
}
@media (min-width: 992px) {
  .app-shell .session-page {
    max-width: 960px;
    padding: 40px 32px;
  }
  .app-shell-admin .session-page {
    max-width: 1200px;
  }
  .app-shell .mobile-logout {
    display: none;
  }
}
</style>
