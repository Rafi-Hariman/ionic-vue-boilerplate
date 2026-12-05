<template>
  <div class="pill-field">
    <label v-if="label" :class="hideLabel ? 'sr-only' : 'field-label'" :for="inputId">{{ label }}</label>
    <div class="input-shell" :class="{ 'has-error': Boolean(error) }">
      <IonIcon v-if="icon" class="leading-icon" :icon="icon" aria-hidden="true" />
      <input
        :id="inputId"
        v-model="model"
        class="pill-input"
        :type="type"
        :inputmode="inputmode"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :aria-label="label"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? errorId : undefined"
        v-bind="$attrs"
      />
      <slot name="trailing" />
    </div>
    <p v-if="error" :id="errorId" class="field-error" role="alert">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { useId } from 'vue';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    hideLabel?: boolean;
    type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';
    inputmode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
    placeholder?: string;
    autocomplete?: string;
    icon?: string;
    error?: string;
    id?: string;
  }>(),
  {
    type: 'text',
  },
);

const model = defineModel<string>({ default: '' });
const generatedId = useId();
const inputId = props.id ?? `pill-input-${generatedId}`;
const errorId = `${inputId}-error`;
</script>

<style scoped>
.pill-field {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.field-label {
  color: var(--app-text);
  font-size: 14px;
  font-weight: 700;
}

.input-shell {
  display: flex;
  min-width: 0;
  height: var(--app-field-height);
  align-items: center;
  gap: 20px;
  padding: 0 24px;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  box-shadow: none;
  transition: box-shadow 120ms ease;
}

.input-shell:focus-within {
  box-shadow: var(--app-focus-ring);
}

.input-shell.has-error,
.input-shell.has-error:focus-within {
  box-shadow: var(--app-error-ring);
}

.leading-icon {
  width: 22px;
  height: 22px;
  flex: 0 0 22px;
  color: var(--app-muted);
}

.pill-input {
  width: 100%;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--app-text);
  font-size: 16px;
}

.pill-input::placeholder {
  color: var(--app-muted);
  opacity: 1;
}

.field-error {
  margin: 0;
  color: var(--app-danger);
  font-size: 14px;
}
</style>
