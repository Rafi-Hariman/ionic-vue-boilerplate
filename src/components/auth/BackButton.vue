<template>
  <button class="back-button" type="button" :aria-label="label" @click="goBack">
    <IonIcon :icon="chevronBackOutline" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
import { IonIcon, useIonRouter } from '@ionic/vue';
import { chevronBackOutline } from 'ionicons/icons';
import { participantTransition } from '@/utils/participantMotion';

const props = withDefaults(defineProps<{ fallbackRoute?: string; label?: string }>(), {
  fallbackRoute: '/',
  label: 'Kembali',
});

const router = useIonRouter();

function goBack(): void {
  if (router.canGoBack()) {
    router.back(participantTransition);
    return;
  }

  router.replace(props.fallbackRoute, participantTransition);
}
</script>

<style scoped>
.back-button {
  display: inline-grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-soft);
  color: var(--app-text);
  cursor: pointer;
}

.back-button ion-icon {
  width: 22px;
  height: 22px;
}
</style>
