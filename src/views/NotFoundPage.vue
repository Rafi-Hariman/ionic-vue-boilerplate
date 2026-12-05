<template>
  <IonPage
    ><IonContent>
      <main class="session-page">
        <PageHeader title="Halaman tidak ditemukan" />
        <p>Periksa alamat halaman atau kembali ke beranda.</p>
        <PrimaryButton @click="router.replace('/')">Ke Beranda</PrimaryButton>
      </main>
    </IonContent></IonPage
  >
</template>
<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';
import PageHeader from '@/components/app/PageHeader.vue';
import PrimaryButton from '@/components/auth/PrimaryButton.vue';
const router = useIonRouter();
</script>
