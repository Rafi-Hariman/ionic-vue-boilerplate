<template>
  <p class="auth-footer-link">
    <span>{{ prompt }}</span>
    <RouterLink :to="to">{{ linkText }}</RouterLink>
  </p>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

defineProps<{ prompt: string; linkText: string; to: string }>();
</script>

<style scoped>
.auth-footer-link {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
  margin: 0;
  color: var(--app-muted);
  font-size: 14px;
}

.auth-footer-link a {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  color: var(--app-brand-strong);
  font-weight: 700;
  text-decoration: none;
}

.auth-footer-link > span {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
}
</style>
