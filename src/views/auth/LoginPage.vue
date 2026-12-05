<template>
  <AuthLayout>
    <template #title><h1>Log in</h1></template>
    <template #subtitle
      ><p>Enter your email and password to securely access your account and manage your services.</p></template
    >
    <template #form>
      <form @submit.prevent="submit">
        <fieldset class="auth-fields" :disabled="auth.loading">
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
            name="password"
            required
            minlength="8"
          />
          <div class="auth-options">
            <label class="auth-check"
              ><input v-model="remember" type="checkbox" name="remember" /><span>Remember me</span></label
            >
            <RouterLink to="/forgot-password">Forgot Password</RouterLink>
          </div>
          <PrimaryButton type="submit" :loading="auth.loading">Login</PrimaryButton>
        </fieldset>
        <p v-if="error" class="auth-notice" role="alert">{{ error }}</p>
        <p v-if="registered" class="auth-notice" role="status">Account created. Log in to continue.</p>
      </form>
    </template>
    <template #footer>
      <AuthFooterLink
        v-if="appConfig.allowRegister"
        prompt="Don't have an account?"
        link-text="Sign Up here"
        to="/register"
      />
      <SocialAccountOptions />
    </template>
  </AuthLayout>
</template>

<script setup lang="ts">
import { mail } from 'ionicons/icons';
import { onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import { ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import AuthLayout from '@/components/auth/AuthLayout.vue';
import AuthFooterLink from '@/components/auth/AuthFooterLink.vue';
import PillInput from '@/components/auth/PillInput.vue';
import PasswordInput from '@/components/auth/PasswordInput.vue';
import PrimaryButton from '@/components/auth/PrimaryButton.vue';
import SocialAccountOptions from '@/components/auth/SocialAccountOptions.vue';
import { appConfig } from '@/config/app';
import { homeForRole } from '@/router/guards';
import { useAuthStore } from '@/stores/auth';

const email = ref('');
const password = ref('');
const remember = ref(false);
const error = ref('');
const registered = ref(false);
const auth = useAuthStore();
const router = useRouter();
const route = useRoute();
let active = true;
onIonViewWillEnter(() => {
  active = true;
  email.value = '';
  password.value = '';
  remember.value = false;
  error.value = '';
  registered.value = route.query.registered === '1';
});
onIonViewWillLeave(() => {
  active = false;
  password.value = '';
});

async function submit(): Promise<void> {
  if (auth.loading) return;
  error.value = '';
  registered.value = false;
  try {
    await auth.login({ email: email.value, password: password.value, remember: remember.value });
    if (active && auth.user) await router.replace(homeForRole(auth.user.role));
  } catch (cause) {
    if (active) error.value = cause instanceof Error ? cause.message : 'Unable to log in. Please try again.';
  } finally {
    password.value = '';
  }
}
</script>
