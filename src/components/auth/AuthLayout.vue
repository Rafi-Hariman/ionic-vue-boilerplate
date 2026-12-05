<template>
  <IonPage lang="en">
    <IonContent class="auth-content">
      <main class="auth-frame">
        <section class="auth-panel" aria-label="Account access">
          <nav class="auth-back" aria-label="Back navigation"><BackButton fallback-route="/login" label="Back" /></nav>
          <div class="auth-heading">
            <slot name="title" />
            <slot name="subtitle" />
          </div>
          <div class="auth-form">
            <slot name="form" />
          </div>
          <footer v-if="$slots.footer" class="auth-footer">
            <slot name="footer" />
          </footer>
        </section>
      </main>
    </IonContent>
  </IonPage>
</template>

<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue';
import BackButton from './BackButton.vue';
</script>

<style scoped>
.auth-content {
  --background: var(--app-bg);
}

.auth-frame {
  display: grid;
  min-height: 100%;
  place-items: center;
  padding: max(40px, env(safe-area-inset-top)) max(var(--app-gutter), env(safe-area-inset-right))
    max(40px, env(safe-area-inset-bottom)) max(var(--app-gutter), env(safe-area-inset-left));
}

.auth-panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 420px;
  min-height: calc(100dvh - 80px);
}

.auth-back {
  margin-bottom: 36px;
}

.auth-heading {
  display: grid;
  gap: 8px;
  text-align: center;
  margin-bottom: 36px;
}

.auth-heading :deep(h1) {
  margin: 0;
  color: var(--app-text);
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
}

.auth-heading :deep(p) {
  margin: 0;
  color: var(--app-muted);
  font-size: 14px;
  line-height: 1.5;
}

.auth-form {
  width: 100%;
}

.auth-form :deep(form) {
  display: grid;
  gap: 20px;
}

.auth-footer {
  margin-top: 20px;
  text-align: center;
}

@media (min-width: 768px) {
  .auth-content {
    --background: var(--app-canvas);
  }

  .auth-frame {
    padding: 48px var(--app-gutter);
  }

  .auth-panel {
    min-height: 760px;
    padding: 32px;
    border-radius: var(--app-radius-frame);
    background: var(--app-bg);
    box-shadow: var(--app-shadow-soft);
  }
}
</style>
