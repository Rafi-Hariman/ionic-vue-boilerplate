<template>
  <IonPage>
    <IonContent>
      <main class="session-page survey-done-page">
        <SkeletonList v-if="loading" />
        <ErrorState v-else-if="error" :message="error" @retry="load" />
        <section v-else-if="submission" class="survey-thanks section-stack">
          <IonIcon :icon="checkmarkCircleOutline" class="success-icon" aria-hidden="true" />
          <span class="status-badge">{{ survey?.type === 'posttest' ? 'Post-test selesai' : 'Pre-test selesai' }}</span>
          <h1>Terima kasih!</h1>
          <p>Jawaban Anda sudah tersimpan. Terima kasih sudah berpartisipasi dalam penelitian ini.</p>
          <p v-if="appConfig.showScoreToRespondent" class="survey-score">
            Skor Anda <strong>{{ submission.score }} / 100</strong>
          </p>
          <p class="muted-copy">
            {{
              survey?.type === 'pretest'
                ? 'Anda sekarang dapat melanjutkan ke materi.'
                : 'Seluruh tahapan penelitian telah selesai.'
            }}
          </p>
          <PrimaryButton @click="router.replace('/app/home', participantTransition)">Ke Beranda</PrimaryButton>
        </section>
        <EmptyState
          v-else
          message="Kuesioner ini belum dikirim."
          button-text="Buka kuesioner"
          @action="router.replace(`/survey/${encodeURIComponent(surveyId)}`, participantTransition)"
        />
        <RouterLink v-if="!submission && !loading" class="text-action" to="/app/surveys"
          >Kembali ke daftar kuesioner</RouterLink
        >
      </main>
    </IonContent>
  </IonPage>
</template>
<script setup lang="ts">
import { IonContent, IonIcon, IonPage, onIonViewWillEnter, onIonViewDidLeave, useIonRouter } from '@ionic/vue';
import { checkmarkCircleOutline } from 'ionicons/icons';
import { ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import SkeletonList from '@/components/app/SkeletonList.vue';
import ErrorState from '@/components/app/ErrorState.vue';
import EmptyState from '@/components/app/EmptyState.vue';
import PrimaryButton from '@/components/auth/PrimaryButton.vue';
import { appConfig } from '@/config/app';
import { surveysService } from '@/services/surveys';
import { useAuthStore } from '@/stores/auth';
import type { Submission, Survey } from '@/types';
import { participantTransition } from '@/utils/participantMotion';

const auth = useAuthStore();
const route = useRoute();
const router = useIonRouter();
const surveyId = String(route.params.id);
const survey = ref<Survey | null>(null);
const submission = ref<Submission | null>(null);
const loading = ref(true);
const error = ref('');
let generation = 0;
async function load(): Promise<void> {
  const userId = auth.user?.id;
  if (!userId) return;
  const request = ++generation;
  loading.value = true;
  error.value = '';
  submission.value = null;
  survey.value = null;
  try {
    const [item, sent] = await Promise.all([surveysService.get(userId, surveyId), surveysService.submissions(userId)]);
    if (request !== generation || auth.user?.id !== userId) return;
    survey.value = item;
    submission.value = sent.find((value) => value.surveyId === surveyId) ?? null;
  } catch (cause) {
    if (request === generation) error.value = cause instanceof Error ? cause.message : 'Hasil belum dapat dimuat.';
  } finally {
    if (request === generation) loading.value = false;
  }
}
onIonViewWillEnter(load);
onIonViewDidLeave(() => {
  ++generation;
});
</script>
<style scoped>
.survey-done-page {
  max-width: 600px;
  min-height: 100%;
  align-content: center;
}
.survey-thanks {
  justify-items: center;
  text-align: center;
}
.success-icon {
  width: 88px;
  height: 88px;
  color: var(--app-brand-strong);
}
h1 {
  margin: 0;
  font-size: 32px;
}
p {
  margin: 0;
}
.survey-score {
  display: grid;
  gap: 8px;
  padding: 20px;
  width: 100%;
  border-radius: var(--app-radius-card);
  background: var(--app-brand-soft);
  color: var(--app-brand-strong);
}
.survey-score strong {
  font-size: 32px;
}
.survey-thanks .primary-button {
  margin-top: 16px;
}
</style>
