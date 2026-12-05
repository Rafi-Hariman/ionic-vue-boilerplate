<template>
  <button
    class="survey-card app-card"
    type="button"
    :disabled="status === 'locked' || status === 'complete'"
    @click="$emit('open')"
  >
    <span class="survey-heading"
      ><strong>{{ title }}</strong
      ><IonIcon :icon="status === 'locked' ? lockClosedOutline : clipboardOutline" aria-hidden="true"
    /></span>
    <span class="survey-meta">{{ questionCount }} soal · {{ minutes }} menit</span>
    <span class="status-badge">{{ labels[status] }}</span>
  </button>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { clipboardOutline, lockClosedOutline } from 'ionicons/icons';
defineProps<{
  title: string;
  questionCount: number;
  minutes: number;
  status: 'locked' | 'new' | 'draft' | 'complete';
}>();
defineEmits<{ open: [] }>();
const labels = { locked: 'Terkunci', new: 'Belum', draft: 'Draft', complete: 'Selesai' };
</script>

<style scoped>
.survey-card {
  display: grid;
  width: 100%;
  gap: 12px;
  text-align: left;
  cursor: pointer;
}
.survey-card:disabled {
  cursor: default;
}
.survey-heading {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}
strong {
  font-size: 18px;
  overflow-wrap: anywhere;
}
ion-icon {
  flex-shrink: 0;
  font-size: 22px;
  color: var(--app-muted);
}
.survey-meta {
  color: var(--app-muted);
  font-size: 14px;
}
</style>
