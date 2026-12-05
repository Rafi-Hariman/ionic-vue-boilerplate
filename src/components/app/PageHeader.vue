<template>
  <header class="page-header">
    <BackButton v-if="back" :fallback-route="fallbackRoute" />
    <div class="page-header-copy">
      <h1>{{ title }}</h1>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.actions" class="page-header-actions"><slot name="actions" /></div>
  </header>
</template>

<script setup lang="ts">
import BackButton from '../auth/BackButton.vue';

withDefaults(defineProps<{ title: string; subtitle?: string; back?: boolean; fallbackRoute?: string }>(), {
  back: false,
  fallbackRoute: '/',
});
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
}
.page-header-copy {
  flex: 1;
  min-width: 0;
}
h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: anywhere;
}
p {
  margin: 8px 0 0;
  color: var(--app-muted);
}
.page-header-actions {
  flex-shrink: 0;
}
</style>
