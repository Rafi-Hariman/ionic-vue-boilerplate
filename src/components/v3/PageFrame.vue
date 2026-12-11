<template>
  <IonPage
    ><IonContent
      ><main class="session-page v3-page" :class="{ 'v3-admin': admin }" tabindex="-1">
        <header class="v3-header">
          <div>
            <p class="v3-kicker">{{ admin ? 'Ruang peneliti' : 'Ruang belajar' }}</p>
            <h1>{{ title }}</h1>
            <p v-if="description">{{ description }}</p>
          </div>
          <RouterLink
            :to="admin ? '/admin/overview' : '/app/account'"
            class="v3-avatar"
            :aria-label="admin ? 'Dashboard admin' : 'Buka akun'"
            >{{ auth.user?.name.slice(0, 1) || 'P' }}</RouterLink
          >
        </header>
        <slot />
        <footer class="v3-footer">{{ appConfig.name }} <span>Belajar dengan perhatian.</span></footer>
      </main></IonContent
    ></IonPage
  >
</template>
<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { RouterLink } from 'vue-router';
import { appConfig } from '@/config/app';
import { useAuthStore } from '@/stores/auth';
defineProps<{ title: string; description?: string; admin?: boolean }>();
const auth = useAuthStore();
</script>
