<template>
  <IonPage>
    <IonContent>
      <main class="session-page">
        <PageHeader :title="isAdmin ? 'Ringkasan' : 'Beranda'" :subtitle="appConfig.name" />
        <section class="app-card">
          <p>Halo, {{ auth.user?.name }}.</p>
          <p>Anda masuk sebagai {{ isAdmin ? 'admin' : 'responden' }}.</p>
          <p>Data demo digunakan untuk mencoba aplikasi.</p>
        </section>
        <LogoutButton class="mobile-logout" />
      </main>
    </IonContent>
  </IonPage>
</template>

<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';
import { computed } from 'vue';
import PageHeader from '@/components/app/PageHeader.vue';
import LogoutButton from '@/components/layout/LogoutButton.vue';
import { appConfig } from '@/config/app';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const isAdmin = computed(() => auth.user?.role === 'admin');
</script>
