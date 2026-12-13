<template>
  <header class="respondent-header">
    <nav class="respondent-header-row" aria-label="Navigasi ruang belajar">
      <RouterLink v-if="back" :to="back.path" class="respondent-back">
        <IonIcon :icon="arrowBackOutline" aria-hidden="true" />
        <span>{{ back.label }}</span>
      </RouterLink>
      <RouterLink v-else to="/app/home" class="respondent-brand" aria-label="TAMARA, beranda">
        <img :src="appConfig.icon" alt="" width="32" height="32" />
        <span>{{ appConfig.name }}</span>
      </RouterLink>
      <RouterLink to="/app/account" class="respondent-account" aria-label="Buka akun Anda">
        <span class="respondent-identity">
          <strong>{{ auth.user?.name || 'Peserta' }}</strong>
          <span v-if="auth.user?.email">{{ auth.user.email }}</span>
        </span>
        <span class="respondent-avatar" aria-hidden="true">{{ auth.user?.name?.trim().slice(0, 1).toUpperCase() || 'P' }}</span>
      </RouterLink>
    </nav>
  </header>
</template>
<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { RouterLink } from 'vue-router';
import { arrowBackOutline } from 'ionicons/icons';
import { appConfig } from '@/config/app';
import { useAuthStore } from '@/stores/auth';
defineProps<{ back: { path: string; label: string } | null }>();
const auth = useAuthStore();
</script>
