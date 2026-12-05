<template>
  <IonPage
    ><IonContent>
      <main class="session-page">
        <PageHeader :title="title" :subtitle="appConfig.name" />
        <p>{{ description }}</p>
        <LogoutButton v-if="profile" class="mobile-logout" />
      </main> </IonContent
  ></IonPage>
</template>
<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';
import { computed } from 'vue';
import PageHeader from '@/components/app/PageHeader.vue';
import LogoutButton from '@/components/layout/LogoutButton.vue';
import { appConfig } from '@/config/app';
const props = defineProps<{ title: string; profile?: boolean }>();
const description = computed(() =>
  props.profile
    ? 'Data profil akan tersedia di tahap pengembangan berikutnya.'
    : 'Konten halaman ini akan tersedia di tahap pengembangan berikutnya.',
);
</script>
