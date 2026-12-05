<template>
  <IonPage>
    <IonContent>
      <main class="session-page respondent-page">
        <PageHeader title="Kuesioner" subtitle="Ikuti tahapan penelitian sesuai urutan." />
        <SkeletonList v-if="surveys.loading" />
        <ErrorState v-else-if="surveys.error" :message="surveys.error" @retry="load" />
        <EmptyState
          v-else-if="!surveys.items.length"
          message="Belum ada kuesioner yang tersedia."
          button-text="Muat ulang"
          @action="load"
        />
        <template v-else>
          <p class="muted-copy">
            Selesaikan pre-test, pelajari semua materi, lalu isi post-test. Jawaban yang sudah dikirim tidak dapat
            diubah.
          </p>
          <div class="material-grid">
            <SurveyCard
              v-for="item in surveys.items"
              :key="item.survey.id"
              :title="item.survey.title"
              :minutes="item.survey.minutes"
              :question-count="item.survey.questions.length"
              :status="cardStatus[item.status]"
              @open="router.push(`/survey/${encodeURIComponent(item.survey.id)}`)"
            />
          </div>
          <p class="example-note">Kuesioner contoh untuk demonstrasi penelitian, bukan pemeriksaan medis.</p>
        </template>
      </main>
    </IonContent>
  </IonPage>
</template>
<script setup lang="ts">
import { IonContent, IonPage, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import PageHeader from '@/components/app/PageHeader.vue';
import SkeletonList from '@/components/app/SkeletonList.vue';
import ErrorState from '@/components/app/ErrorState.vue';
import EmptyState from '@/components/app/EmptyState.vue';
import SurveyCard from '@/components/app/SurveyCard.vue';
import { useAuthStore } from '@/stores/auth';
import { useSurveysStore } from '@/stores/surveys';
import type { SurveyStatus } from '@/types';

const auth = useAuthStore();
const surveys = useSurveysStore();
const router = useIonRouter();
const cardStatus: Record<SurveyStatus, 'locked' | 'new' | 'draft' | 'complete'> = {
  locked: 'locked',
  'not-started': 'new',
  draft: 'draft',
  completed: 'complete',
};
async function load(): Promise<void> {
  if (!auth.user) return;
  try {
    await surveys.load(auth.user.id);
  } catch {
    /* The store exposes the load failure through ErrorState above. */
  }
}
onIonViewWillEnter(load);
</script>
