<template>
  <AuthLayout>
    <template #title><h1>Create Account</h1></template>
    <template #subtitle><p>Create a new account to get started and enjoy seamless access to our features.</p></template>
    <template #form>
      <form @submit.prevent="submit">
        <fieldset class="auth-fields" :disabled="auth.loading">
          <PillInput
            v-model="name"
            label="Name"
            hide-label
            placeholder="Name"
            autocomplete="name"
            name="name"
            :icon="person"
            :error="nameError"
            required
          />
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
          <PasswordInput
            v-model="password"
            label="Password"
            hide-label
            placeholder="Password"
            autocomplete="new-password"
            name="password"
            required
            minlength="8"
          />
          <PasswordInput
            v-model="confirmation"
            label="Confirm Password"
            hide-label
            placeholder="Confirm Password"
            autocomplete="new-password"
            name="confirmation"
            required
            minlength="8"
            :error="confirmationError"
            @update:model-value="confirmationError = ''"
          />
          <PrimaryButton class="register-submit" type="submit" :loading="auth.loading">Create Account</PrimaryButton>
        </fieldset>
        <p v-if="notice" class="auth-notice" role="alert">{{ notice }}</p>
      </form>
    </template>
    <template #footer>
      <AuthFooterLink prompt="Already have an account?" link-text="Sign In here" to="/login" />
      <SocialAccountOptions />
    </template>
  </AuthLayout>
</template>

<script setup lang="ts">
import { mail, person } from 'ionicons/icons';
import { onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import AuthLayout from '@/components/auth/AuthLayout.vue';
import AuthFooterLink from '@/components/auth/AuthFooterLink.vue';
import PillInput from '@/components/auth/PillInput.vue';
import PasswordInput from '@/components/auth/PasswordInput.vue';
import PrimaryButton from '@/components/auth/PrimaryButton.vue';
import SocialAccountOptions from '@/components/auth/SocialAccountOptions.vue';
import { useAuthStore } from '@/stores/auth';
import { validateRegistration } from '@/utils/validation';

const name = ref('');
const email = ref('');
const password = ref('');
const confirmation = ref('');
const confirmationError = ref('');
const notice = ref('');
const nameError = ref('');
const auth = useAuthStore();
const router = useRouter();
let active = true;
onIonViewWillEnter(() => {
  active = true;
  notice.value = '';
  confirmationError.value = '';
  nameError.value = '';
});
onIonViewWillLeave(() => {
  active = false;
  password.value = '';
  confirmation.value = '';
});

async function submit(): Promise<void> {
  if (auth.loading) return;
  notice.value = '';
  const input = { name: name.value, email: email.value, password: password.value, confirmation: confirmation.value };
  const errors = validateRegistration(input);
  confirmationError.value = errors.confirmation ?? '';
  nameError.value = errors.name ?? '';
  if (Object.keys(errors).length) return;
  try {
    await auth.register(input);
    if (active) await router.replace({ path: '/login', query: { registered: '1' } });
  } catch (cause) {
    if (active) notice.value = cause instanceof Error ? cause.message : 'Unable to create account. Please try again.';
  } finally {
    password.value = '';
    confirmation.value = '';
  }
}
</script>

<style scoped>
.register-submit {
  margin-top: 12px;
}
</style>
