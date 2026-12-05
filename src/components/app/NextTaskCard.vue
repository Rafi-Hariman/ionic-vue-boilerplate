<template>
  <section class="next-task-card">
    <p class="task-label">{{ label }}</p>
    <h2>{{ title }}</h2>
    <p class="task-estimate">{{ minutes }} menit</p>
    <IonButton :disabled="disabled" @click="$emit('start')">{{ buttonText }}</IonButton>
  </section>
</template>

<script setup lang="ts">
import { IonButton } from '@ionic/vue';
withDefaults(
  defineProps<{ title: string; minutes: number; label?: string; buttonText?: string; disabled?: boolean }>(),
  {
    label: 'Langkah berikutnya',
    buttonText: 'Mulai sekarang',
    disabled: false,
  },
);
defineEmits<{ start: [] }>();
</script>

<style scoped>
.next-task-card {
  padding: 24px;
  border-radius: var(--app-radius-card);
  background: var(--app-brand);
  color: var(--app-text);
  box-shadow: var(--app-shadow-soft);
}
p {
  margin: 0;
}
.task-label {
  font-size: 14px;
}
h2 {
  margin: 8px 0;
  font-size: 24px;
  font-weight: 700;
  overflow-wrap: anywhere;
}
.task-estimate {
  margin-bottom: 20px;
}
ion-button {
  --background: var(--app-surface);
  --background-activated: var(--app-bg);
  --background-hover: var(--app-bg);
  --color: var(--app-text);
  min-height: 44px;
  margin: 0;
}
</style>
