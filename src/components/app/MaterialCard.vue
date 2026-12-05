<template>
  <button class="material-card app-card" type="button" :disabled="disabled" @click="$emit('open')">
    <img v-if="imageUrl" :src="imageUrl" alt="" loading="lazy" />
    <span v-else class="material-placeholder"><IonIcon :icon="bookOutline" aria-hidden="true" /></span>
    <span class="material-copy"
      ><strong>{{ title }}</strong
      ><span>{{ minutes }} menit</span
      ><span class="status-badge">{{ completed ? 'Selesai' : 'Belum selesai' }}</span></span
    >
    <IonIcon :icon="completed ? checkmarkCircleOutline : chevronForwardOutline" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { bookOutline, checkmarkCircleOutline, chevronForwardOutline } from 'ionicons/icons';
withDefaults(
  defineProps<{ title: string; minutes: number; imageUrl?: string; completed?: boolean; disabled?: boolean }>(),
  { completed: false, disabled: false },
);
defineEmits<{ open: [] }>();
</script>

<style scoped>
.material-card {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 12px;
  text-align: left;
  cursor: pointer;
}
img,
.material-placeholder {
  width: 64px;
  height: 72px;
  flex: 0 0 64px;
  border-radius: var(--app-radius-card);
  object-fit: cover;
}
.material-placeholder {
  display: grid;
  place-items: center;
  background: var(--app-brand-soft);
  color: var(--app-brand-strong);
  font-size: 26px;
}
.material-copy {
  display: grid;
  flex: 1;
  min-width: 0;
  gap: 4px;
}
strong {
  font-size: 18px;
  overflow-wrap: anywhere;
}
.material-copy > span {
  color: var(--app-muted);
  font-size: 14px;
}
.material-copy > .status-badge {
  color: var(--app-brand-strong);
}
.material-card > ion-icon {
  flex-shrink: 0;
  font-size: 22px;
  color: var(--app-brand-strong);
}
</style>
