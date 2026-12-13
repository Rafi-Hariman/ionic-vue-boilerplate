<template>
  <IonButton
    class="primary-button"
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading"
    @click="$emit('click', $event)"
  >
    <IonSpinner v-if="loading" name="crescent" aria-hidden="true" />
    <slot>{{ loading ? 'Memproses…' : 'Lanjutkan' }}</slot>
  </IonButton>
</template>

<script setup lang="ts">
import { IonButton, IonSpinner } from '@ionic/vue';

withDefaults(
  defineProps<{
    disabled?: boolean;
    loading?: boolean;
    type?: 'button' | 'submit' | 'reset';
  }>(),
  {
    disabled: false,
    loading: false,
    type: 'button',
  },
);

defineEmits<{ click: [event: MouseEvent] }>();
</script>

<style scoped>
.primary-button {
  --background: var(--app-button-bg);
  --background-activated: var(--app-brand-pressed);
  --background-focused: var(--app-brand-pressed);
  --background-hover: var(--app-brand-pressed);
  --border-radius: var(--app-radius-pill);
  --box-shadow: var(--app-shadow-button);
  --color: var(--app-surface);
  --padding-bottom: 0;
  --padding-end: 24px;
  --padding-start: 24px;
  --padding-top: 0;
  display: flex;
  width: fit-content;
  max-width: 100%;
  justify-self: end;
  align-self: end;
  min-height: var(--app-field-height);
  margin: 0;
  margin-inline-start: auto;
  font-size: 17px;
  font-weight: 400;
  letter-spacing: 0;
  text-transform: none;
}

.primary-button ion-spinner {
  width: 20px;
  height: 20px;
  margin-inline-end: 10px;
  color: var(--app-surface);
}
</style>
