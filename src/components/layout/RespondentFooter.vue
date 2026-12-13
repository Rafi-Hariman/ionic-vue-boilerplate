<template>
  <footer class="respondent-footer">
    <span class="respondent-brand">{{ appConfig.name }}</span>
    <LogoutButton />
  </footer>
</template>
<script setup lang="ts">
import LogoutButton from '@/components/layout/LogoutButton.vue';
import { appConfig } from '@/config/app';
</script>
