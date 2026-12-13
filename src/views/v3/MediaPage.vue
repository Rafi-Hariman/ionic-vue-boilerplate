<template>
  <PageFrame
    :title="kind === 'video' ? 'Video Materi' : media?.title || 'Materi'"
    :class="{ 'video-material-page': kind === 'video' }"
    :width="kind === 'video' ? 'video' : 'default'"
    description="Ambil waktu Anda. Pemahaman tumbuh selangkah demi selangkah."
  >
    <span v-if="kind === 'video'" class="vm-step" aria-live="polite">
      <span :key="videoStep">Langkah {{ videoStep + 1 }} dari {{ videoStepCount }}</span>
    </span>
    <p v-if="learning.loading" role="status">Memuat materi…</p>
    <section v-if="learning.error" class="v3-card">
      <p class="v3-error" role="alert">{{ learning.error }}</p>
      <button class="v3-button" @click="learning.load">Coba lagi</button>
    </section>
    <p v-if="completionError" class="v3-error" role="alert">{{ completionError }}</p>
    <section v-if="learning.data?.pre === null" class="v3-card v3-empty">
      <div class="v3-icon-tile lavender"><IonIcon :icon="lockClosedOutline" /></div>
      <h2>Materi akan segera terbuka</h2>
      <p>Selesaikan pretest untuk mulai mempelajari materi.</p>
      <RouterLink to="/app/pretest" class="v3-button primary">Buka pretest</RouterLink>
    </section>
    <template v-else-if="learning.data && !learning.error && !learning.loading">
      <span v-if="kind !== 'video' && learning.data.media[kind]" class="v3-badge" role="status">{{
        kind === 'poster' ? '✓ Pratinjau sudah ditinjau' : '✓ Selesai dipelajari · Anda dapat membuka kembali'
      }}</span>
      <template v-if="kind === 'module'">
        <FlipbookEmbed @progress="updateBookProgress" @request-complete="complete" />
        <section class="v3-card" aria-labelledby="module-completion-title">
          <h2 id="module-completion-title">Selesai membaca modul?</h2>
          <p v-if="!moduleReachedEnd">Baca hingga halaman terakhir untuk membuka konfirmasi selesai.</p>
          <p v-else>Anda sudah mencapai halaman terakhir. Konfirmasikan setelah selesai membaca seluruh materi.</p>
          <div class="form-actions">
            <button
              class="v3-button primary"
              :disabled="!moduleReachedEnd || learning.data.media.module || confirming"
              @click="complete"
            >
              {{ learning.data.media.module ? 'Sudah selesai' : 'Konfirmasi selesai membaca' }}
            </button>
          </div>
          <p v-if="learning.data.media.module" role="status">
            Modul selesai dipelajari. Anda dapat membacanya kembali.
          </p>
        </section>
      </template>
      <template v-else-if="kind === 'video'">
        <div class="vm-stage" @keydown="navigateVideo">
          <div
            ref="videoList"
            class="vm-track"
            :style="{ transform: 'translateX(-' + videoStep * 100 + '%)' }"
            aria-label="Dua video pembelajaran dan konfirmasi"
          >
            <section
              v-for="(video, index) in learning.content.videos"
              :key="video.id"
              class="vm-slide"
              :inert="videoStep !== index"
              :aria-labelledby="'video-title-' + video.id"
            >
              <div class="vm-card">
                <header class="vm-video-heading">
                  <div>
                    <small>VIDEO {{ index + 1 }} DARI {{ learning.content.videos.length }}</small>
                    <h2 :id="'video-title-' + video.id">{{ video.title }}</h2>
                  </div>
                  <div class="vm-video-actions">
                    <span class="vm-duration">{{ video.durationLabel }}</span
                    ><a
                      class="vm-open"
                      :href="video.src"
                      target="_blank"
                      rel="noopener noreferrer"
                      :aria-label="'Buka video ' + video.title + ' di tab baru'"
                      @click="pauseVideos()"
                      ><span>Buka video</span
                      ><span class="vm-arrow"><IonIcon :icon="arrowUpOutline" aria-hidden="true" /></span
                    ></a>
                  </div>
                </header>
                <div class="vm-video-wrap">
                  <video
                    class="vm-video"
                    :src="video.src"
                    :data-video-id="video.id"
                    :aria-labelledby="'video-title-' + video.id"
                    :aria-describedby="'video-help-' + video.id"
                    controls
                    playsinline
                    preload="metadata"
                    @loadedmetadata="videoStates[video.id] = 'ready'"
                    @error="videoStates[video.id] = 'error'"
                    @play="playVideo"
                  >
                    Browser Anda belum mendukung pemutar video. Gunakan tautan Buka video di atas.
                  </video>
                </div>
                <p v-if="!videoStates[video.id]" class="vm-player-status" role="status">Menyiapkan pemutar…</p>
                <div v-if="videoStates[video.id] === 'error'" class="vm-player-error">
                  <p role="alert">Video belum dapat dimuat. Coba muat ulang atau buka video langsung.</p>
                  <button type="button" class="vm-button vm-ghost" @click="reloadVideo(video.id)">
                    Muat ulang video
                  </button>
                </div>
                <p :id="'video-help-' + video.id" class="vm-sr">
                  Tekan putar untuk menonton. Anda dapat menjeda atau membuka layar penuh.
                </p>
              </div>
            </section>
            <section
              class="vm-slide"
              :inert="videoStep !== videoStepCount - 1"
              aria-labelledby="video-completion-title"
            >
              <div class="vm-card vm-confirm">
                <h2 id="video-completion-title">Sudah menonton kedua video?</h2>
                <template v-if="!learning.data.media.video">
                  <p class="vm-info">
                    <IonIcon :icon="informationCircleOutline" aria-hidden="true" />Tonton Lindungi Diri dan Lindungi Si
                    Kecil sampai akhir, lalu konfirmasikan penyelesaian Anda.
                  </p>
                  <div class="vm-confirm-row">
                    <label class="vm-check"
                      ><input
                        v-model="watched"
                        type="checkbox"
                        :disabled="confirming || learning.data.media.video"
                      /><span>Saya telah menonton kedua video sampai akhir.</span></label
                    ><button
                      type="button"
                      class="vm-button"
                      :disabled="!watched || learning.data.media.video || confirming"
                      @click="complete"
                    >
                      <span>{{ confirming ? 'Menyimpan…' : 'Konfirmasi selesai' }}</span
                      ><span class="vm-arrow"><IonIcon :icon="arrowForwardOutline" aria-hidden="true" /></span>
                    </button>
                  </div>
                </template>
                <div v-else class="vm-confirm-row" role="status">
                  <span class="vm-success"
                    ><IonIcon :icon="checkmarkCircleOutline" aria-hidden="true" />Penyelesaian video tercatat.</span
                  ><RouterLink to="/app/materials" class="vm-button"
                    >Kembali ke materi<span class="vm-arrow"
                      ><IonIcon :icon="arrowForwardOutline" aria-hidden="true" /></span
                  ></RouterLink>
                </div>
              </div>
            </section>
          </div>
        </div>
        <nav class="vm-nav" aria-label="Navigasi video" @keydown="navigateVideo">
          <button
            type="button"
            class="vm-button vm-ghost"
            :class="{ 'vm-hidden': videoStep === 0 }"
            :disabled="videoStep === 0"
            @click="changeVideoStep(videoStep - 1)"
          >
            <span class="vm-arrow"><IonIcon :icon="arrowBackOutline" aria-hidden="true" /></span>Sebelumnya
          </button>
          <div class="vm-dots" aria-hidden="true">
            <span v-for="step in videoStepCount" :key="step" :class="{ 'is-current': videoStep === step - 1 }" />
          </div>
          <button
            type="button"
            class="vm-button"
            :class="{ 'vm-hidden': videoStep === videoStepCount - 1 }"
            :disabled="videoStep === videoStepCount - 1"
            @click="changeVideoStep(videoStep + 1)"
          >
            <span>{{ videoStep === 0 ? 'Video berikutnya' : 'Lanjut konfirmasi' }}</span
            ><span class="vm-arrow"><IonIcon :icon="arrowForwardOutline" aria-hidden="true" /></span>
          </button>
        </nav>
      </template>
      <template v-else
        ><section class="v3-card v3-stack" aria-labelledby="poster-title">
          <h2 id="poster-title">{{ learning.content.poster.title }}</h2>
          <p>{{ learning.content.poster.description }}</p>
          <div class="v3-poster-dummy" aria-label="Contoh susunan e-poster, tanpa materi final">
            <IonIcon :icon="imageOutline" aria-hidden="true" />
            <p class="v3-kicker">Pratinjau e-poster</p>
            <div v-for="(section, i) in learning.content.poster.sections" :key="section" class="v3-poster-slot">
              <span class="v3-kicker">{{ i + 1 }}</span><strong>{{ section }}</strong>
              <span class="v3-poster-lines" aria-hidden="true"></span>
            </div>
          </div>
          <div class="v3-callout">
            <IonIcon :icon="informationCircleOutline" aria-hidden="true" />
            <p>
              Konfirmasi hanya mencatat bahwa Anda telah melihat pratinjau. Tinjauan ini tidak dihitung sebagai data penelitian.
            </p>
          </div>
          <label class="v3-check">
            <input v-model="posterReviewed" type="checkbox" :disabled="confirming || learning.data.media.poster" />
            Saya sudah melihat seluruh pratinjau.
          </label>
          <div class="form-actions">
            <button
              class="v3-button primary"
              :disabled="!posterReviewed || learning.data.media.poster || confirming"
              @click="complete"
            >
              {{ learning.data.media.poster ? 'Pratinjau sudah ditinjau' : 'Konfirmasi tinjauan' }}
            </button>
          </div>
        </section></template
      >
    </template>
  </PageFrame>
</template>
<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue';
import { RouterLink } from 'vue-router';
import { IonIcon, onIonViewWillEnter, onIonViewWillLeave, alertController, useIonRouter } from '@ionic/vue';
import {
  lockClosedOutline,
  informationCircleOutline,
  imageOutline,
  arrowBackOutline,
  arrowForwardOutline,
  arrowUpOutline,
  checkmarkCircleOutline,
} from 'ionicons/icons';
import PageFrame from '@/components/v3/PageFrame.vue';
import FlipbookEmbed from '@/components/v3/FlipbookEmbed.vue';
import type { FlipbookProgress } from '@/services/flipbook';
import { useLearningStore } from '@/stores/learning';
import { useAuthStore } from '@/stores/auth';
import type { MediaKind } from '@/services/learning';
import { participantDialog, participantTransition } from '@/utils/participantMotion';
const props = defineProps<{ kind: MediaKind }>();
const router = useIonRouter();
const learning = useLearningStore();
const auth = useAuthStore();
const media = computed(() => learning.content.media.find((m) => m.id === props.kind));
const moduleReachedEnd = ref(false);
const bookProgress = ref<FlipbookProgress | null>(null);
const confirming = ref(false);
const completionError = ref('');
const videoList = ref<HTMLElement | null>(null);
const videoStates = ref<Record<string, 'ready' | 'error'>>({});
const videoStep = ref(0);
const videoStepCount = computed(() => learning.content.videos.length + 1);
function changeVideoStep(step: number): void {
  pauseVideos();
  videoStep.value = Math.max(0, Math.min(videoStepCount.value - 1, step));
}
function navigateVideo(event: KeyboardEvent): void {
  if (event.target instanceof Element && event.target.closest('input, textarea, video, [contenteditable="true"]'))
    return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    changeVideoStep(videoStep.value + (event.key === 'ArrowRight' ? 1 : -1));
  }
}
function pauseVideos(except?: HTMLVideoElement): void {
  videoList.value?.querySelectorAll('video').forEach((video) => {
    if (video !== except) video.pause();
  });
}
function playVideo(event: Event): void {
  if (event.currentTarget instanceof HTMLVideoElement) {
    if (!active) event.currentTarget.pause();
    else pauseVideos(event.currentTarget);
  }
}
function reloadVideo(id: string): void {
  delete videoStates.value[id];
  videoList.value?.querySelectorAll('video').forEach((video) => {
    if (video.dataset.videoId === id) video.load();
  });
}
const watched = ref(false);
const posterReviewed = ref(false);
let active = false;
let contextVersion = 0;
let dialog: HTMLIonAlertElement | undefined;
function updateBookProgress(progress: FlipbookProgress | null): void {
  bookProgress.value = progress;
  moduleReachedEnd.value = !!progress && progress.visited.includes(progress.total);
}
async function complete(): Promise<void> {
  if (
    !active ||
    confirming.value ||
    !learning.data ||
    learning.data.pre === null ||
    learning.data.media[props.kind] ||
    (props.kind === 'poster' &&
      (!posterReviewed.value || learning.content.poster.kind !== 'development-placeholder')) ||
    (props.kind === 'module' && !moduleReachedEnd.value) ||
    (props.kind === 'video' && !watched.value)
  )
    return;
  const userId = auth.user?.id;
  const kind = props.kind;
  const version = contextVersion;
  completionError.value = '';
  confirming.value = true;
  let alert: HTMLIonAlertElement | undefined;
  try {
    alert = await alertController.create({
      ...participantDialog(),
      header: kind === 'poster' ? 'Konfirmasi tinjauan?' : 'Konfirmasi selesai?',
      message:
        props.kind === 'module'
          ? 'Saya telah selesai membaca modul. Materi tetap dapat dibuka kembali.'
          : kind === 'video'
            ? 'Saya telah menonton kedua video sampai akhir. Materi tetap dapat dibuka kembali.'
            : 'Yang tercatat hanya tinjauan pratinjau. Materi lengkap belum tersedia.',
      buttons: [
        { text: 'Kembali', role: 'cancel' },
        { text: kind === 'poster' ? 'Konfirmasi tinjauan' : 'Konfirmasi selesai', role: 'confirm' },
      ],
    });
    if (!active || version !== contextVersion) return;
    dialog = alert;
    const dismissal = alert.onDidDismiss();
    await alert.present();
    if (!active || version !== contextVersion) {
      await alert.dismiss();
      return;
    }
    if (
      (await dismissal).role === 'confirm' &&
      active &&
      version === contextVersion &&
      userId &&
      userId === auth.user?.id &&
      kind === props.kind &&
      learning.data?.pre != null &&
      (kind !== 'module' || moduleReachedEnd.value) &&
      (kind !== 'video' || watched.value) &&
      (kind !== 'poster' || posterReviewed.value)
    ) {
      await learning.complete(
        kind,
        kind === 'module' && bookProgress.value
          ? {
              ...bookProgress.value,
              visited: [...bookProgress.value.visited],
              missions: [...bookProgress.value.missions],
            }
          : undefined,
      );
      if (active && version === contextVersion && userId === auth.user?.id && kind === props.kind) {
        router.replace('/app/materials', participantTransition);
      }
    }
  } catch (cause) {
    if (active && version === contextVersion)
      completionError.value =
        cause instanceof Error ? cause.message : 'Penyelesaian belum dapat dikonfirmasi. Silakan coba lagi.';
  } finally {
    if (dialog === alert) dialog = undefined;
    if (version === contextVersion) confirming.value = false;
  }
}
watch([() => auth.user?.id, () => props.kind], () => {
  contextVersion++;
  confirming.value = false;
  if (dialog) void dialog.dismiss(undefined, 'cancel');
  moduleReachedEnd.value = false;
  bookProgress.value = null;
  pauseVideos();
  videoStates.value = {};
  videoStep.value = 0;
  watched.value = false;
  posterReviewed.value = false;
  completionError.value = '';
  learning.load();
});
function leave(): void {
  pauseVideos();
  active = false;
  contextVersion++;
  confirming.value = false;
  if (dialog) void dialog.dismiss(undefined, 'cancel');
}
onIonViewWillLeave(leave);
onBeforeUnmount(leave);
onIonViewWillEnter(() => {
  active = true;
  learning.load();
});
</script>
