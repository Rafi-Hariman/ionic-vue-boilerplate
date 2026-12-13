<template>
  <IonPage
    ><IonContent>
      <main class="session-page" :class="{ 'participant-recovery': auth.user?.role !== 'admin' }">
        <PageHeader title="Sesi belum dapat dipulihkan" />
        <ErrorState
          :message="auth.error || 'Periksa izin penyimpanan browser, lalu coba lagi.'"
          :retrying="auth.loading"
          @retry="retry"
        />
        <LogoutButton />
      </main> </IonContent
  ></IonPage>
</template>
<script setup lang="ts">
import { IonContent, IonPage, useIonRouter } from '@ionic/vue';
import LogoutButton from '@/components/layout/LogoutButton.vue';
import ErrorState from '@/components/app/ErrorState.vue';
import PageHeader from '@/components/app/PageHeader.vue';
import { useAuthStore } from '@/stores/auth';
import { participantTransition } from '@/utils/participantMotion';
const auth = useAuthStore();
const router = useIonRouter();
async function retry(): Promise<void> {
  if (auth.loading) return;
  try {
    await auth.restore();
    router.replace('/', auth.user?.role === 'admin' ? undefined : participantTransition);
  } catch {
    /* The auth store exposes the failure in ErrorState. */
  }
}
</script>
