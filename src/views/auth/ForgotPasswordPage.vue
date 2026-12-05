<template>
  <AuthLayout>
    <template #title><h1>Forgot Password</h1></template>
    <template #subtitle
      ><p>Enter your email address to receive a reset link and regain access to your account.</p></template
    >
    <template #form>
      <form @submit.prevent="submit">
        <fieldset class="auth-fields" :disabled="loading">
          <PillInput
            v-model="email"
            label="Email address"
            hide-label
            placeholder="Email address"
            type="email"
            inputmode="email"
            autocomplete="email"
            name="email"
            :icon="mail"
            required
          />
          <PrimaryButton class="forgot-submit" type="submit" :loading="loading">Continue</PrimaryButton>
        </fieldset>
        <p v-if="notice" class="auth-notice" role="status">{{ notice }}</p>
        <p v-if="error" class="auth-notice" role="alert">{{ error }}</p>
      </form>
    </template>
  </AuthLayout>
</template>

<script setup lang="ts">
import { mail } from 'ionicons/icons';
import { onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import { ref } from 'vue';
import AuthLayout from '@/components/auth/AuthLayout.vue';
import PillInput from '@/components/auth/PillInput.vue';
import PrimaryButton from '@/components/auth/PrimaryButton.vue';
import { authService } from '@/services/auth';

const email = ref('');
const notice = ref('');
const error = ref('');
const loading = ref(false);
let generation = 0;
onIonViewWillEnter(() => {
  notice.value = '';
  error.value = '';
});
onIonViewWillLeave(() => {
  ++generation;
  loading.value = false;
});
async function submit(): Promise<void> {
  if (loading.value) return;
  const request = ++generation;
  loading.value = true;
  notice.value = '';
  error.value = '';
  try {
    const message = await authService.requestPasswordReset(email.value);
    if (request === generation) notice.value = message;
  } catch (cause) {
    if (request === generation)
      error.value = cause instanceof Error ? cause.message : 'Unable to request password reset. Please try again.';
  } finally {
    if (request === generation) loading.value = false;
  }
}
</script>

<style scoped>
.forgot-submit {
  margin-top: 12px;
}
</style>
