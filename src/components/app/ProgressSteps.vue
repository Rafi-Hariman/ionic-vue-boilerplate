<template>
  <ol class="progress-steps" aria-label="Tahapan penelitian">
    <li
      v-for="(step, index) in steps"
      :key="step.label"
      :class="step.status"
      :aria-current="step.status === 'active' ? 'step' : undefined"
    >
      <span class="step-marker"
        ><IonIcon
          v-if="step.status !== 'active'"
          :icon="step.status === 'complete' ? checkmarkOutline : lockClosedOutline"
          aria-hidden="true"
        /><span v-else>{{ index + 1 }}</span></span
      >
      <span
        >{{ step.label }}<span class="sr-only">, {{ statusLabel[step.status] }}</span></span
      >
    </li>
  </ol>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { checkmarkOutline, lockClosedOutline } from 'ionicons/icons';
defineProps<{ steps: { label: string; status: 'complete' | 'active' | 'locked' }[] }>();
const statusLabel = { complete: 'Selesai', active: 'Aktif', locked: 'Terkunci' };
</script>

<style scoped>
.progress-steps {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 0;
  margin: 0;
  list-style: none;
}
li {
  display: grid;
  flex: 1;
  justify-items: center;
  gap: 8px;
  color: var(--app-muted);
  text-align: center;
  font-size: 14px;
}
.step-marker {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
}
.step-marker ion-icon {
  font-size: 20px;
}
.active,
.complete {
  color: var(--app-brand-strong);
}
.active .step-marker,
.complete .step-marker {
  background: var(--app-brand-soft);
}
.active {
  font-weight: 700;
}
</style>
