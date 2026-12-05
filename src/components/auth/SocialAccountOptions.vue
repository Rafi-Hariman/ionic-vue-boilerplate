<template>
  <section class="social-options" aria-label="Continue with a social account">
    <p>Or Continue With Account</p>
    <div class="social-buttons">
      <button type="button" aria-label="Continue with Facebook" @click="showUnavailable('Facebook')">
        <svg class="facebook-logo" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M14 22v-9h3l.5-4H14V6.5c0-1.2.4-2 2-2H18V1.1A24 24 0 0 0 15.1 1C12.2 1 10 2.8 10 6v3H7v4h3v9Z" />
        </svg>
      </button>
      <button type="button" aria-label="Continue with Google" @click="showUnavailable('Google')">
        <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path
            class="google-blue"
            d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.2h6.7c3.9-3.6 6-8.9 6-15.1Z"
          />
          <path
            class="google-green"
            d="M24 44c5.4 0 10-1.8 13.4-4.9l-6.7-5.2c-1.8 1.2-4 1.9-6.7 1.9-5.2 0-9.7-3.5-11.3-8.2H5.8v5.4A20.2 20.2 0 0 0 24 44Z"
          />
          <path
            class="google-yellow"
            d="M12.7 27.6A12 12 0 0 1 12 24c0-1.3.2-2.5.7-3.6V15H5.8A20 20 0 0 0 4 24c0 3.2.8 6.3 2.2 9l6.5-5.4Z"
          />
          <path
            class="google-red"
            d="M24 12.2c3 0 5.6 1 7.7 3l5.9-5.8A19.5 19.5 0 0 0 24 4 20.2 20.2 0 0 0 5.8 15l6.9 5.4c1.6-4.7 6.1-8.2 11.3-8.2Z"
          />
        </svg>
      </button>
      <button type="button" aria-label="Continue with Apple" @click="showUnavailable('Apple')">
        <IonIcon :icon="logoApple" aria-hidden="true" />
      </button>
    </div>
    <p v-if="notice" class="social-notice" role="status">{{ notice }}</p>
  </section>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { logoApple } from 'ionicons/icons';
import { ref } from 'vue';

const notice = ref('');
function showUnavailable(provider: string): void {
  notice.value = `${provider} sign-in is currently unavailable.`;
}
</script>

<style scoped>
.social-options {
  margin-top: 16px;
  padding-top: 28px;
  border-top: 1px solid var(--app-divider);
}
p {
  margin: 0;
  color: var(--app-muted);
  font-size: 14px;
}
.social-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 28px;
}
button {
  display: inline-grid;
  place-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-soft);
  color: var(--app-text);
  cursor: pointer;
}
ion-icon,
svg {
  width: 24px;
  height: 24px;
}
.facebook-logo {
  fill: currentColor;
}
.google-blue {
  fill: var(--app-google-blue);
}
.google-green {
  fill: var(--app-google-green);
}
.google-yellow {
  fill: var(--app-google-yellow);
}
.google-red {
  fill: var(--app-google-red);
}
.social-notice {
  margin-top: 16px;
}
</style>
