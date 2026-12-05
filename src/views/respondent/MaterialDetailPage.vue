<template>
  <IonPage
    ><IonContent
      ><main class="session-page respondent-page">
        <PageHeader title="Detail materi" back fallback-route="/app/materials" />
        <SkeletonList v-if="loading" />
        <ErrorState v-else-if="error" :message="error" @retry="load" />
        <article v-else-if="material" class="section-stack">
          <span class="status-badge">{{ material.category }} · {{ material.minutes }} menit</span>
          <h2 class="material-title">{{ material.title }}</h2>
          <p class="example-note">Contoh untuk demonstrasi penelitian, bukan saran medis.</p>
          <img v-if="material.imageUrl" class="material-image" :src="material.imageUrl" alt="Ilustrasi materi" />
          <template v-if="videoUrl">
            <iframe
              v-if="playVideo"
              class="material-video"
              :src="videoUrl"
              :title="`Video: ${material.title}`"
              allow="fullscreen; picture-in-picture"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen
            />
            <button v-else class="video-trigger app-card" type="button" @click="playVideo = true">
              <IonIcon :icon="playCircleOutline" aria-hidden="true" />Putar video materi
            </button>
          </template>
          <p v-else-if="material.videoUrl" class="muted-copy">Video belum dapat ditampilkan.</p>
          <div class="material-body app-card">{{ material.body }}</div>
          <p v-if="completed" class="completion-notice" role="status">
            Materi ini sudah selesai. Progres Anda tersimpan.
          </p>
          <p v-if="saveError" role="alert" class="save-error">{{ saveError }}</p>
          <PrimaryButton :loading="saving" :disabled="completed" @click="complete">{{
            completed ? 'Materi selesai' : saving ? 'Menyimpan…' : 'Tandai selesai'
          }}</PrimaryButton>
          <RouterLink class="text-action" to="/app/materials">Kembali ke daftar materi</RouterLink>
        </article>
      </main></IonContent
    ></IonPage
  >
</template>
<script setup lang="ts">
import { IonContent, IonIcon, IonPage, onIonViewWillEnter, onIonViewDidLeave } from '@ionic/vue';
import { playCircleOutline } from 'ionicons/icons';
import { computed, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import PageHeader from '@/components/app/PageHeader.vue';
import SkeletonList from '@/components/app/SkeletonList.vue';
import ErrorState from '@/components/app/ErrorState.vue';
import PrimaryButton from '@/components/auth/PrimaryButton.vue';
import { materialsService } from '@/services/materials';
import { useAuthStore } from '@/stores/auth';
import { useMaterialsStore } from '@/stores/materials';
import type { Material } from '@/types';
const auth = useAuthStore();
const materials = useMaterialsStore();
const route = useRoute();
// Ionic caches this page. Capture the ID for this instance so another detail route cannot change it.
const materialId = String(route.params.id);
const material = ref<Material | null>(null);
const loading = ref(true);
const error = ref('');
const saveError = ref('');
const saving = ref(false);
const playVideo = ref(false);
let generation = 0;
const completed = computed(() =>
  materials.progress.some((item) => item.userId === auth.user?.id && item.materialId === materialId),
);
const videoUrl = computed(() => {
  if (!material.value?.videoUrl) return null;
  try {
    const url = new URL(material.value.videoUrl);
    if (url.protocol !== 'https:') return null;
    if (
      ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname) &&
      /^\/embed\/[\w-]+$/.test(url.pathname)
    )
      return `https://www.youtube-nocookie.com${url.pathname}`;
    if (url.hostname === 'player.vimeo.com' && /^\/video\/\d+$/.test(url.pathname))
      return `${url.origin}${url.pathname}`;
  } catch {
    return null;
  }
  return null;
});
async function load(): Promise<void> {
  const userId = auth.user?.id;
  if (!userId) return;
  const request = ++generation;
  loading.value = true;
  error.value = '';
  saveError.value = '';
  material.value = null;
  playVideo.value = false;
  try {
    const [item] = await Promise.all([materialsService.get(userId, materialId), materials.load(userId)]);
    if (request === generation && auth.user?.id === userId) material.value = item;
  } catch (cause) {
    if (request === generation) error.value = cause instanceof Error ? cause.message : 'Materi belum dapat dimuat.';
  } finally {
    if (request === generation) loading.value = false;
  }
}
async function complete(): Promise<void> {
  const userId = auth.user?.id;
  if (!userId || saving.value || completed.value || !material.value) return;
  saving.value = true;
  saveError.value = '';
  try {
    await materials.complete(userId, materialId);
  } catch (cause) {
    saveError.value = cause instanceof Error ? cause.message : 'Progres belum dapat disimpan. Coba lagi.';
  } finally {
    saving.value = false;
  }
}
onIonViewWillEnter(load);
onIonViewDidLeave(() => {
  ++generation;
  playVideo.value = false;
});
</script>
