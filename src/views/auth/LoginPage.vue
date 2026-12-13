<template>
  <IonPage>
    <IonContent class="login-content login-theme">
      <main class="welcome-layout login-theme">
        <section class="welcome-story" aria-labelledby="welcome-title">
          <div class="tamara-brand">
            <img :src="appConfig.icon" alt="" width="44" height="44" />
            <span>{{ appConfig.name }}</span>
          </div>
          <h1 id="welcome-title">Belajar untuk <span>melindungi anak.</span></h1>
          <p class="login-lead">Pelajari materi perlindungan anak lewat modul, video, dan e-poster. Belajar bertahap, mendampingi dengan peduli.</p>
          <ul class="login-tiles" aria-label="Isi pembelajaran">
            <li class="login-tile login-tile-module"><span class="login-tile-icon"><IonIcon :icon="bookOutline" /></span><span class="login-tile-step">01</span><div><h2>Modul bertahap</h2><p>Materi dibuka satu tahap demi satu tahap.</p></div></li>
            <li class="login-tile login-tile-video"><span class="login-tile-icon"><IonIcon :icon="playOutline" /></span><span class="login-tile-step">02</span><div><h2>Video pendamping</h2><p>Contoh mendampingi anak dengan peduli.</p></div></li>
            <li class="login-tile login-tile-poster"><span class="login-tile-icon"><IonIcon :icon="documentTextOutline" /></span><span class="login-tile-step">03</span><div><h2>E-poster</h2><p>Ringkasan visual untuk kelas dan ruang guru.</p></div></li>
          </ul>
        </section>
        <section class="welcome-panel" aria-labelledby="login-title">
          <div class="login-card-top"><span class="login-badge"><IonIcon :icon="heartOutline" aria-hidden="true" />Ruang belajar pendidik</span></div>
          <h2 id="login-title">Selamat datang</h2>
          <div v-if="error" class="login-status login-status-error" role="alert" aria-live="polite">
            <IonIcon :icon="alertCircleOutline" aria-hidden="true" /><div><strong>Tidak dapat masuk</strong><span>{{ error }}</span></div>
          </div>
          <button class="v3-button primary welcome-google" :disabled="auth.loading" @click="startLogin">
            <span class="login-google-mark" aria-hidden="true"><svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg></span>
            <span class="login-cta-label">{{ auth.loading ? 'Menghubungkan ke Google…' : runtimeConfig.cloud ? 'Masuk dengan Google' : 'Lanjutkan dengan email' }}</span>
            <span class="login-cta-go"><span v-if="auth.loading" class="login-spinner" aria-hidden="true"></span><IonIcon v-else :icon="arrowForwardOutline" aria-hidden="true" /></span>
          </button>
          <div class="login-card-band">
            <p class="login-help"><IonIcon :icon="informationCircleOutline" aria-hidden="true" /><span>Akun Google tidak bisa dipakai? Hubungi admin sekolah.</span></p>
          </div>
          <button
            v-if="error && runtimeConfig.cloud && runtimeConfig.redirectEnabled"
            class="v3-button action-end"
            :disabled="auth.loading"
            @click="loginGoogle(true)"
          >
            Coba login dengan pengalihan
          </button>
        </section>
        <footer class="welcome-footer"><IonIcon :icon="lockClosedOutline" aria-hidden="true" />{{ appConfig.name }}, pembelajaran perlindungan anak</footer>
      </main>
      <IonModal
        class="tamara-modal participant-dialog"
        :animated="!reducedMotion()"
        aria-labelledby="email-dialog-title"
        :is-open="chooseAccount"
        @did-dismiss="chooseAccount = false"
      >
        <IonContent>
          <form class="tamara-modal-body" @submit.prevent="submit">
            <div>
              <h1 id="email-dialog-title" class="tamara-modal-title">Masuk dengan email</h1>
              <p>Masukkan email untuk mencoba aplikasi. Ini belum merupakan autentikasi Google.</p>
            </div>
            <label class="v3-field"
              >Email akun<input
                v-model="email"
                type="email"
                autocomplete="email"
                required
                placeholder="nama@contoh.com"
            /></label>
            <p v-if="error" role="alert" class="v3-error">{{ error }}</p>
            <div class="form-actions">
              <button type="button" class="tamara-dialog-action" @click="chooseAccount = false">Tutup</button>
              <button type="submit" class="tamara-dialog-action" :disabled="auth.loading">
                {{ auth.loading ? 'Memproses…' : 'Lanjutkan' }}
              </button>
            </div>
          </form>
        </IonContent>
      </IonModal>
    </IonContent>
  </IonPage>
</template>
<script setup lang="ts">
import {
  IonPage,
  IonContent,
  IonModal,
  IonIcon,
  onIonViewWillEnter,
  useIonRouter,
} from '@ionic/vue';
import { alertCircleOutline, arrowForwardOutline, bookOutline, documentTextOutline, heartOutline, informationCircleOutline, lockClosedOutline, playOutline } from 'ionicons/icons';
import { ref } from 'vue';
import { runtimeConfig } from '@/config/runtime';
import { appConfig } from '@/config/app';
import { useAuthStore } from '@/stores/auth';
import { homeForRole } from '@/router/guards';
import { participantTransition, reducedMotion } from '@/utils/participantMotion';
const auth = useAuthStore();
const router = useIonRouter();
const chooseAccount = ref(false);
const email = ref('');
const error = ref('');
onIonViewWillEnter(() => {
  email.value = '';
  error.value = '';
  chooseAccount.value = false;
});
function startLogin(): void {
  if (runtimeConfig.cloud) void loginGoogle();
  else chooseAccount.value = true;
}
function openHome(): void {
  const role = auth.user?.role;
  if (role) router.replace(homeForRole(role), role === 'respondent' ? participantTransition : undefined);
}
async function loginGoogle(redirect = false): Promise<void> {
  error.value = '';
  try {
    await auth.loginGoogle(redirect);
    openHome();
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Login belum berhasil. Coba lagi.';
  }
}
async function submit(): Promise<void> {
  error.value = '';
  try {
    await auth.loginPresentation(email.value);
    chooseAccount.value = false;
    openHome();
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Belum dapat masuk. Silakan coba lagi.';
  }
}
</script>
