<template>
  <IonPage
    :class="{
      'respondent-frame': !admin && !hideHeader,
      'respondent-frame-video': width === 'video',
      'respondent-frame-wide': width === 'wide',
    }"
  >
    <IonContent>
      <main
        class="session-page v3-page"
        :class="{ 'v3-admin': admin, 'v3-admin-dashboard': dashboard, 'v3-admin-results': results }"
        tabindex="-1"
      >
        <RespondentHeader v-if="!admin && !hideHeader" :back="back" />
        <slot v-if="!hideHeader && !hideHeading" name="header">
          <header v-if="!admin" class="respondent-heading">
            <h1>{{ title }}</h1>
            <p v-if="description">{{ description }}</p>
          </header>
          <header v-else class="v3-admin-page-heading">
            <h1>{{ title }}</h1>
            <slot name="actions" />
          </header>
        </slot>
        <slot />
        <RespondentFooter v-if="!admin && !hideFooter" />
        <slot v-else-if="admin && !hideFooter" name="footer">
          <footer class="v3-footer">{{ appConfig.name }}</footer>
        </slot>
      </main>
    </IonContent>
  </IonPage>
</template>
<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import RespondentHeader from '@/components/layout/RespondentHeader.vue';
import RespondentFooter from '@/components/layout/RespondentFooter.vue';
import { appConfig } from '@/config/app';
const props = defineProps<{
  title: string;
  description?: string;
  admin?: boolean;
  dashboard?: boolean;
  results?: boolean;
  hideHeader?: boolean;
  hideHeading?: boolean;
  hideFooter?: boolean;
  width?: 'default' | 'video' | 'wide';
}>();
const route = useRoute();
const back = computed(() => {
  if (props.admin || route.path === '/app/home') return null;
  return route.path.startsWith('/app/materials/')
    ? { path: '/app/materials', label: 'Kembali ke materi' }
    : { path: '/app/home', label: 'Kembali ke beranda' };
});
</script>
