<template>
  <IonPage
    ><IonContent>
      <main class="session-page" :class="{ 'participant-recovery': route.meta.role === 'respondent' }">
        <PageHeader title="Halaman tidak ditemukan" />
        <p>Periksa alamat halaman atau kembali ke beranda.</p>
        <PrimaryButton @click="router.replace('/', route.meta.role === 'respondent' ? participantTransition : undefined)">
          Ke Beranda
        </PrimaryButton>
      </main>
    </IonContent></IonPage
  >
</template>
<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';
import { useRoute } from 'vue-router';
import PageHeader from '@/components/app/PageHeader.vue';
import PrimaryButton from '@/components/auth/PrimaryButton.vue';
import { participantTransition } from '@/utils/participantMotion';
const router = useIonRouter();
const route = useRoute();
</script>
