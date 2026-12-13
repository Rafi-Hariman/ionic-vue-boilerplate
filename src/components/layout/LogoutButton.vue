<template>
  <div class="logout-control">
    <button type="button" :disabled="busy || auth.loading" @click="logout">
      <IonIcon :icon="logOutOutline" aria-hidden="true" />
      <span>{{ auth.loading ? 'Memproses…' : 'Keluar' }}</span>
    </button>
    <p v-if="error" role="alert">{{ error }}</p>
  </div>
</template>
<script setup lang="ts">
import { IonIcon, alertController, useIonRouter } from '@ionic/vue';
import { logOutOutline } from 'ionicons/icons';
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { participantDialog, participantTransition, reducedMotion } from '@/utils/participantMotion';

const auth = useAuthStore();
const router = useIonRouter();
const busy = ref(false);
const error = ref('');
async function logout(): Promise<void> {
  if (busy.value || auth.loading) return;
  busy.value = true;
  error.value = '';
  const participant = auth.user?.role === 'respondent';
  try {
    const alert = await alertController.create({
      ...(participant ? participantDialog() : { cssClass: 'tamara-confirm-dialog admin-confirm', animated: !reducedMotion() }),
      header: 'Keluar dari akun?',
      message: 'Sesi di perangkat ini akan berakhir. Jawaban dan progres yang tersimpan tetap tersedia saat Anda masuk kembali.',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        { text: 'Keluar', role: 'confirm' },
      ],
    });
    await alert.present();
    if ((await alert.onDidDismiss()).role !== 'confirm') return;
    await auth.logout();
    router.replace('/login', participant ? participantTransition : undefined);
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Belum dapat keluar. Coba lagi.';
  } finally {
    busy.value = false;
  }
}
</script>
<style scoped>
button {
  display: flex;
  align-items: center;
  gap: 12px;
  width: fit-content;
  max-width: 100%;
  margin-inline-start: auto;
  min-height: 48px;
  padding: 12px 16px;
  border: 0;
  border-radius: var(--app-radius-pill);
  color: var(--app-text);
  background: var(--app-surface);
  cursor: pointer;
  text-align: left;
}
button:hover {
  background: var(--app-brand-soft);
}
button:disabled {
  cursor: wait;
}
ion-icon {
  flex: 0 0 22px;
  width: 22px;
  height: 22px;
  color: var(--app-muted);
}
p {
  color: var(--app-danger);
  font-size: 14px;
  overflow-wrap: anywhere;
}
</style>
