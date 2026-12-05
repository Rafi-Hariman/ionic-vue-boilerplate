<template>
  <article class="stat-card app-card">
    <p>{{ label }}</p>
    <strong>{{ value }}</strong>
  </article>
</template>

<script setup lang="ts">
defineProps<{ label: string; value: number | string }>();
</script>

<style scoped>
p {
  margin: 0 0 8px;
  color: var(--app-muted);
  font-size: 14px;
}
strong {
  font-size: 32px;
  line-height: 1.2;
  overflow-wrap: anywhere;
}
</style>
