<template>
  <IonPage>
    <IonContent>
      <main class="welcome-layout">
        <section class="welcome-story" aria-labelledby="welcome-title">
          <span class="v3-sticker">Your learning space</span>
          <h1 id="welcome-title">Small steps.<br />Meaningful<br /><span>change.</span></h1>
          <p>A space to learn, reflect, and grow.<br />Your learning journey starts with you.</p>
          <div class="welcome-cards" aria-hidden="true">
            <div class="welcome-mini lavender"><IonIcon :icon="bookOutline" /><span>Learn at your pace</span></div>
            <div class="welcome-mini mint"><IonIcon :icon="heartOutline" /><span>Make a difference</span></div>
          </div>
        </section>
        <section class="welcome-panel" aria-labelledby="login-title">
          <div class="welcome-symbol"><IonIcon :icon="sparklesOutline" aria-hidden="true" /></div>
          <p class="v3-kicker">A fresh perspective</p>
          <h2 id="login-title">Welcome back.</h2>
          <p>Continue with your Google account to pick up where you left off.</p>
          <button class="v3-button primary welcome-google" @click="chooseAccount = true">
            Google <IonIcon :icon="arrowForwardOutline" aria-hidden="true" />
          </button>
          <p class="welcome-footnote">One account. Your own learning journey.</p>
        </section>
        <footer class="welcome-footer">Learn with care. Grow with confidence.</footer>
      </main>
      <IonModal :is-open="chooseAccount" @did-dismiss="chooseAccount = false">
        <IonHeader
          ><IonToolbar
            ><IonTitle>Continue</IonTitle
            ><IonButtons slot="end"><IonButton @click="chooseAccount = false">Close</IonButton></IonButtons></IonToolbar
          ></IonHeader
        >
        <IonContent
          ><form class="session-page v3-page" @submit.prevent="submit">
            <h1>Your account</h1>
            <p>Enter the email address you want to continue with.</p>
            <label class="v3-field"
              >Account email<input
                v-model="email"
                type="email"
                autocomplete="email"
                required
                placeholder="you@example.com"
            /></label>
            <p v-if="error" role="alert" class="v3-error">{{ error }}</p>
            <button class="v3-button primary" :disabled="auth.loading">
              {{ auth.loading ? 'Continuing…' : 'Continue' }}
            </button>
          </form></IonContent
        >
      </IonModal>
    </IonContent>
  </IonPage>
</template>
<script setup lang="ts">
import {
  IonPage,
  IonContent,
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  onIonViewWillEnter,
  useIonRouter,
} from '@ionic/vue';
import { arrowForwardOutline, bookOutline, heartOutline, sparklesOutline } from 'ionicons/icons';
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { homeForRole } from '@/router/guards';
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
async function submit(): Promise<void> {
  error.value = '';
  try {
    await auth.loginPresentation(email.value);
    chooseAccount.value = false;
    if (auth.user) router.replace(homeForRole(auth.user.role));
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Unable to continue. Try again.';
  }
}
</script>
