<template>
  <IonPage
    ><IonContent
      ><main class="session-page respondent-page">
        <PageHeader title="Beranda" :subtitle="`Halo, ${auth.user?.name ?? ''}.`">
          <template #actions
            ><RouterLink to="/app/profile" class="profile-avatar" aria-label="Buka profil">{{
              initials
            }}</RouterLink></template
          >
        </PageHeader>
        <SkeletonList v-if="loading" />
        <ErrorState v-else-if="error" :message="error" @retry="load" />
        <template v-else>
          <NextTaskCard
            v-if="nextTask"
            :title="nextTask.title"
            :minutes="nextTask.minutes"
            :button-text="nextTask.button"
            @start="router.push(nextTask.path)"
          />
          <section v-else class="app-card">
            <h2>Semua tahap selesai</h2>
            <p>Terima kasih sudah mengikuti seluruh rangkaian penelitian contoh ini.</p>
          </section>
          <section class="section-stack" aria-labelledby="progress-title">
            <div class="section-heading">
              <h2 id="progress-title">Perjalanan Anda</h2>
              <span>{{ completedCount }}/{{ materials.items.length }} materi</span>
            </div>
            <ProgressSteps :steps="steps" />
          </section>
          <section class="section-stack" aria-labelledby="latest-title">
            <div class="section-heading">
              <h2 id="latest-title">Materi terbaru</h2>
              <RouterLink to="/app/materials">Lihat semua</RouterLink>
            </div>
            <p v-if="!pretestDone" class="muted-copy">Selesaikan pre-test untuk membuka materi.</p>
            <EmptyState
              v-if="!materials.items.length"
              message="Belum ada materi yang tersedia."
              button-text="Muat ulang"
              @action="load"
            />
            <div v-else class="material-grid">
              <MaterialCard
                v-for="item in materials.items.slice(-3).reverse()"
                :key="item.id"
                v-bind="item"
                :completed="completedIds.has(item.id)"
                :disabled="!pretestDone"
                @open="router.push(`/app/materials/${item.id}`)"
              />
            </div>
          </section>
          <p class="example-note">Konten contoh untuk demonstrasi penelitian, bukan saran medis.</p>
        </template>
      </main></IonContent
    ></IonPage
  >
</template>
<script setup lang="ts">
import { IonContent, IonPage, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import PageHeader from '@/components/app/PageHeader.vue';
import NextTaskCard from '@/components/app/NextTaskCard.vue';
import ProgressSteps from '@/components/app/ProgressSteps.vue';
import MaterialCard from '@/components/app/MaterialCard.vue';
import SkeletonList from '@/components/app/SkeletonList.vue';
import ErrorState from '@/components/app/ErrorState.vue';
import EmptyState from '@/components/app/EmptyState.vue';
import { useRespondentData } from '@/composables/useRespondentData';
const {
  auth,
  materials,
  surveys,
  loading,
  error,
  load,
  pretestDone,
  posttestDone,
  completedIds,
  completedCount,
  allMaterialsDone,
} = useRespondentData();
const router = useIonRouter();
const initials = computed(() =>
  auth.user?.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase(),
);
const steps = computed<{ label: string; status: 'complete' | 'active' | 'locked' }[]>(() => [
  { label: 'Pre-test', status: pretestDone.value ? 'complete' : 'active' },
  { label: 'Materi', status: !pretestDone.value ? 'locked' : allMaterialsDone.value ? 'complete' : 'active' },
  {
    label: 'Post-test',
    status: posttestDone.value ? 'complete' : pretestDone.value && allMaterialsDone.value ? 'active' : 'locked',
  },
]);
const nextTask = computed(() => {
  if (!pretestDone.value) {
    const pretest = surveys.items.find((item) => item.survey.type === 'pretest');
    return {
      title: 'Mulai dari pre-test',
      minutes: pretest?.survey.minutes ?? 0,
      button: 'Buka kuesioner',
      path: '/app/surveys',
    };
  }
  const material = materials.items.find((item) => !completedIds.value.has(item.id));
  if (material)
    return {
      title: material.title,
      minutes: material.minutes,
      button: 'Pelajari materi',
      path: `/app/materials/${material.id}`,
    };
  if (!posttestDone.value)
    return {
      title: 'Lanjutkan ke post-test',
      minutes: surveys.items.find((item) => item.survey.type === 'posttest')?.survey.minutes ?? 0,
      button: 'Buka kuesioner',
      path: '/app/surveys',
    };
  return null;
});
onIonViewWillEnter(load);
</script>
