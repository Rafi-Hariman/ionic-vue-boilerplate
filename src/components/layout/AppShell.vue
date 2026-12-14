<template>
  <IonPage :class="['app-shell', `app-shell-${role}`]">
    <IonSplitPane :content-id="contentId" :when="role === 'admin' ? 'xl' : 'lg'">
      <SideMenu :role="role" :content-id="contentId" />
      <div :id="contentId" class="shell-content">
        <AdminTopbar v-if="role === 'admin'" />
        <div class="shell-tabs">
          <IonTabs :key="tabsEntry">
            <IonRouterOutlet />
            <BottomTabs :role="role" />
          </IonTabs>
        </div>
      </div>
    </IonSplitPane>
  </IonPage>
</template>
<script setup lang="ts">
import { IonPage, IonRouterOutlet, IonSplitPane, IonTabs } from '@ionic/vue';
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import BottomTabs from './BottomTabs.vue';
import AdminTopbar from './AdminTopbar.vue';
import SideMenu from './SideMenu.vue';
import type { Role } from '@/types';
const props = defineProps<{ role: Role }>();
const contentId = `${props.role}-content`;
const route = useRoute();
const tabsEntry = ref(0);
// Re-entering from focus mode can target a different tab than the cached outlet.
// Recreate that tab context once on entry; normal navigation keeps its stacks.
watch(
  () => route.path,
  (path, previous) => {
    const prefix = props.role === 'respondent' ? '/app/' : '/admin/';
    if (path.startsWith(prefix) && !previous.startsWith(prefix)) tabsEntry.value++;
  },
);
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
.app-shell-admin .shell-content {
  display: flex;
  flex-direction: column;
}
.app-shell .shell-tabs {
  position: relative;
  height: 100%;
  min-width: 0;
}
.app-shell-admin .shell-tabs {
  height: auto;
  flex: 1;
  min-height: 0;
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
