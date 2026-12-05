<template>
  <div class="skeleton-list" role="status" aria-label="Sedang memuat data" aria-busy="true">
    <div v-for="item in count" :key="item" class="skeleton-card app-card" aria-hidden="true">
      <IonSkeletonText :animated="!reduceMotion" class="skeleton-thumb" />
      <div class="skeleton-copy">
        <IonSkeletonText :animated="!reduceMotion" /><IonSkeletonText :animated="!reduceMotion" class="short-line" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonSkeletonText } from '@ionic/vue';
withDefaults(defineProps<{ count?: number }>(), { count: 3 });
const reduceMotion =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
</script>

<style scoped>
.skeleton-list {
  display: grid;
  gap: 12px;
}
.skeleton-card {
  display: flex;
  align-items: center;
  gap: 12px;
}
.skeleton-thumb {
  width: 64px;
  height: 64px;
  flex-shrink: 0;
  border-radius: var(--app-radius-card);
}
.skeleton-copy {
  flex: 1;
  min-width: 0;
}
.skeleton-copy ion-skeleton-text {
  height: 16px;
}
.skeleton-copy .short-line {
  width: 60%;
}
</style>
