<template>
  <PillInput
    v-model="model"
    :id="id"
    :label="label"
    :hide-label="hideLabel"
    :type="showPassword ? 'text' : 'password'"
    :inputmode="inputmode"
    :placeholder="placeholder"
    :autocomplete="autocomplete"
    :error="error"
    :icon="lockClosed"
  >
    <template #trailing>
      <button
        class="visibility-toggle"
        type="button"
        :aria-label="showPassword ? hidePasswordLabel : showPasswordLabel"
        :aria-pressed="showPassword"
        @click="showPassword = !showPassword"
      >
        <IonIcon :icon="showPassword ? eyeOutline : eyeOffOutline" aria-hidden="true" />
      </button>
    </template>
  </PillInput>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { eyeOffOutline, eyeOutline, lockClosed } from 'ionicons/icons';
import { ref } from 'vue';

import PillInput from './PillInput.vue';

withDefaults(
  defineProps<{
    label: string;
    hideLabel?: boolean;
    showPasswordLabel?: string;
    hidePasswordLabel?: string;
    placeholder?: string;
    autocomplete?: string;
    error?: string;
    id?: string;
    inputmode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
  }>(),
  {
    showPasswordLabel: 'Show password',
    hidePasswordLabel: 'Hide password',
    placeholder: undefined,
    autocomplete: 'current-password',
    error: undefined,
    id: undefined,
    inputmode: undefined,
  },
);

const model = defineModel<string>({ default: '' });
const showPassword = ref(false);
</script>

<style scoped>
.visibility-toggle {
  display: inline-grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  margin-right: -16px;
  padding: 0;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: transparent;
  color: var(--app-subtle);
  cursor: pointer;
}

.visibility-toggle ion-icon {
  width: 22px;
  height: 22px;
}
</style>
