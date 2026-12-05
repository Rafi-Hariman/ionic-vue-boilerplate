<template>
  <label class="option-card" :class="{ selected: model === value, disabled }">
    <input v-model="model" type="radio" :name="name" :value="value" :disabled="disabled" :required="required" />
    <span>{{ label }}</span>
  </label>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ name: string; value: string; label: string; disabled?: boolean; required?: boolean }>(), {
  disabled: false,
  required: false,
});
const model = defineModel<string>({ default: '' });
</script>

<style scoped>
.option-card {
  display: flex;
  min-height: 56px;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: var(--app-radius-card);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-soft);
  color: var(--app-text);
  cursor: pointer;
}
.selected {
  background: var(--app-brand-soft);
  box-shadow: var(--app-focus-ring);
}
.option-card:focus-within {
  outline: 2px solid var(--app-brand-strong);
  outline-offset: 3px;
}
input {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  margin: 0;
  accent-color: var(--app-brand-strong);
}
span {
  overflow-wrap: anywhere;
}
.disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
