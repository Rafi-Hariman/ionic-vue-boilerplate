<template>
  <PageFrame
    :title="titles[page] || 'Ruang belajar'"
    :description="descriptions[page]"
    :hide-heading="page === 'home'"
    :width="page === 'home' ? 'wide' : 'default'"
    :class="{
      'v3-home': page === 'home',
      'evaluation-results': page === 'results' || page === 'materials',
      'materials-index': page === 'materials',
    }"
  >
    <p v-if="learning.loading" role="status">Memuat perjalanan belajar…</p>
    <div v-if="learning.error" class="v3-card">
      <p role="alert">{{ learning.error }}</p>
      <button class="v3-button" @click="learning.load">Coba lagi</button>
    </div>
    <template v-else-if="d && !learning.loading">
      <template v-if="page === 'home'">
        <section class="home-hero" aria-labelledby="home-title">
          <div>
            <span class="home-tag">Perjalanan belajar</span>
            <h1 id="home-title">Belajar melindungi anak, satu langkah demi satu langkah.</h1>
            <p>Ikuti tahapan di bawah. Materi dapat dipelajari kembali setelah pretest selesai.</p>
            <RouterLink :to="next.path" class="home-cta">{{ next.label }} <span aria-hidden="true">→</span></RouterLink>
          </div>
          <div class="home-side">
            <div class="home-progress">
              <div class="home-progress-top">
                <b>{{ completed }} dari 5 langkah selesai</b><span class="home-num">{{ learning.progress }}%</span>
              </div>
              <div class="home-segments" role="img" :aria-label="`${completed} dari 5 langkah selesai`">
                <div v-for="group in progressGroups" :key="group.label" class="home-segment">
                  <div><i v-for="(done, i) in group.values" :key="i" :class="{ done }"></i></div>
                  <small>{{ group.label }}</small>
                </div>
              </div>
              <p class="home-note">Dua media dihitung masing-masing. Simulasi dapat diikuti atau dilewati.</p>
            </div>
            <div v-if="countdownUnits" class="home-countdown" role="timer" aria-live="off" :aria-label="countdownLabel">
              <span class="home-countdown-label">Menuju jadwal posttest</span>
              <div class="home-countdown-units">
                <span v-for="unit in countdownUnits" :key="unit.label" class="home-countdown-unit">
                  <strong>{{ unit.value }}</strong><small>{{ unit.label }}</small>
                </span>
              </div>
            </div>
          </div>
        </section>
        <div class="home-heading">
          <h2>Tahapan Anda</h2>
          <p>Tahap berikutnya terbuka setelah tahap sebelumnya selesai.</p>
        </div>
        <section class="home-grid" aria-label="Tahapan pembelajaran">
          <article
            v-for="(step, i) in steps"
            :key="step.path"
            class="home-card"
            :class="{ active: step.active, 'home-materials': i === 1 }"
            :aria-current="step.active ? 'step' : undefined"
          >
            <header>
              <span class="home-number">{{ i + 1 }}</span><span class="home-badge"
                ><span v-if="step.locked" aria-hidden="true">🔒</span>{{ step.status }}</span
              >
            </header>
            <h3 v-if="i === 2">Simulasi AI <small class="home-note">· opsional</small></h3>
            <h3 v-else>{{ step.title }}</h3>
            <p>{{ step.detail }}</p>
            <ul v-if="i === 1" class="home-media">
              <li
                v-for="(media, index) in learning.content.media"
                :key="media.id"
                :class="{ 'is-complete': d.media[media.id] }"
              >
                Media {{ index + 1 }}
                <span>
                  <IonIcon v-if="d.media[media.id]" :icon="checkmarkCircle" aria-hidden="true" />
                  {{ d.media[media.id] ? 'Selesai' : d.pre === null ? 'Belum dibuka' : 'Siap dipelajari' }}
                </span>
              </li>
            </ul>
            <RouterLink v-if="!step.locked" :to="step.path" class="home-go"
              >{{ step.done ? 'Lihat kembali' : 'Buka tahap' }} <span aria-hidden="true">→</span></RouterLink
            >
          </article>
        </section>
      </template>
      <template v-else-if="page === 'stages'">
        <section class="v3-journey-intro" aria-labelledby="journey-title">
          <span class="v3-sticker">Perjalanan belajar</span>
          <h2 id="journey-title">Belajar melindungi anak,<br />satu langkah demi satu langkah.</h2>
          <p>Ikuti tahapan di bawah. Materi dapat dipelajari kembali setelah pretest selesai.</p>
          <RouterLink :to="next.path" class="v3-button primary">
            {{ next.label }}<IonIcon :icon="arrowForwardOutline" aria-hidden="true" />
          </RouterLink>
        </section>
        <section class="v3-journey-progress" aria-label="Progres pembelajaran">
          <div class="v3-row">
            <strong>{{ completed }} dari 5 langkah selesai</strong><span>{{ learning.progress }}%</span>
          </div>
          <progress :value="learning.progress" max="100" aria-label="Progres pembelajaran"></progress>
          <p class="v3-muted">Dua media dihitung masing-masing. Simulasi dapat diikuti atau dilewati.</p>
        </section>
        <ol class="v3-timeline">
          <li
            v-for="(step, i) in steps"
            :key="step.title"
            class="v3-card"
            :class="{ 'is-locked': step.locked, 'is-complete': step.done }"
            :aria-current="step.active ? 'step' : undefined"
          >
            <span class="v3-step-number" :class="step.done ? 'mint' : 'lavender'">
              <IonIcon v-if="step.done" :icon="checkmarkOutline" aria-hidden="true" /><span v-else>{{ i + 1 }}</span>
            </span>
            <div class="v3-step-content">
              <span class="v3-badge">{{ step.status }}</span>
              <h2>{{ step.title }}</h2>
              <p>{{ step.detail }}</p>
              <RouterLink v-if="!step.locked" :to="step.path" class="v3-text-link">
                {{ step.done ? 'Lihat kembali' : 'Buka tahap'
                }}<IonIcon :icon="arrowForwardOutline" aria-hidden="true" />
              </RouterLink>
            </div>
          </li>
        </ol>
      </template>
      <template v-else-if="page === 'materials'">
        <div v-if="d.pre === null" class="v3-callout">
          <IonIcon :icon="lockClosedOutline" aria-hidden="true" />
          <div>
            <h2>Mulai dari pretest</h2>
            <p>Selesaikan pretest untuk membuka seluruh materi pembelajaran.</p>
            <RouterLink to="/app/pretest" class="v3-text-link">Buka pretest →</RouterLink>
          </div>
        </div>
        <div class="materials-content">
          <ul class="materials-list">
            <li v-for="(media, index) in learning.content.media" :key="media.id">
              <RouterLink
                :to="'/app/materials/' + media.id"
                class="materials-item"
                :aria-label="
                  (d.media[media.id] ? 'Selesai dipelajari. Pelajari kembali: ' : 'Buka materi: ') + media.title
                "
              >
                <div class="materials-tile" :class="media.color">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <template v-if="media.id === 'module'">
                      <path d="M3 5.5l9 1.5 9-1.5v12l-9 1.5-9-1.5v-12z" />
                      <path d="M12 7v12.5" />
                    </template>
                    <template v-else-if="media.id === 'video'">
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M10 8.5l5.5 3.5-5.5 3.5v-7z" fill="currentColor" />
                    </template>
                  </svg>
                </div>
                <div class="materials-copy">
                  <p class="materials-meta">{{ media.tag }}</p>
                  <h2>{{ media.title }}</h2>
                  <p class="materials-detail">{{ media.detail }}</p>
                  <span v-if="d.pre === null" class="materials-locked">Selesaikan pretest dahulu</span>
                </div>
                <div class="materials-action">
                  <span v-if="d.media[media.id]" class="materials-check" role="img" aria-label="Selesai dipelajari"
                    ><IonIcon :icon="checkmarkOutline" aria-hidden="true"
                  /></span>
                  <span class="materials-action-label">{{
                    d.media[media.id]
                      ? 'Pelajari kembali'
                      : index === 0 && materialCompleted === 0
                        ? 'Mulai belajar'
                        : 'Lanjut belajar'
                  }}</span>
                  <span class="eval-arrow" aria-hidden="true"
                    ><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg
                  ></span>
                </div>
              </RouterLink>
            </li>
          </ul>
          <section class="materials-progress" :class="{ 'is-complete': learning.allMedia }" aria-live="polite">
            <div class="materials-progress-copy">
              <div class="materials-progress-heading">
                <IonIcon v-if="learning.allMedia" :icon="checkmarkCircleOutline" aria-hidden="true" />
                <h3>
                  {{
                    learning.allMedia
                      ? 'Semua materi sudah dipelajari'
                      : materialCompleted + ' dari ' + learning.content.media.length + ' materi selesai'
                  }}
                </h3>
              </div>
              <div
                class="materials-bar"
                role="progressbar"
                aria-label="Materi selesai dipelajari"
                :aria-valuenow="materialCompleted"
                :aria-valuemax="learning.content.media.length"
                :aria-valuemin="0"
              >
                <i
                  :style="{ width: (materialCompleted / learning.content.media.length) * 100 + '%' }"
                  :class="{ 'is-nearly': materialCompleted === 2 }"
                />
              </div>
              <p>
                {{
                  learning.allMedia
                    ? 'Anda dapat mengikuti atau melewati Simulasi AI.'
                    : 'Pelajari semua materi untuk membuka Simulasi AI.'
                }}
              </p>
            </div>
            <RouterLink v-if="learning.allMedia" to="/app/simulation" class="eval-button"
              >Lanjut ke simulasi<span class="eval-arrow" aria-hidden="true"
                ><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span
            ></RouterLink>
          </section>
        </div>
      </template>
      <template v-else-if="page === 'results'">
        <div class="eval-grid">
          <div class="eval-main">
            <section v-if="previewMode && !preview.submission" class="eval-card eval-empty">
              <IonIcon :icon="statsChartOutline" aria-hidden="true" />
              <h2>Hasil sementara belum tersedia</h2>
              <p>Isi dan kirim posttest untuk melihat hasil evaluasi dari jawaban Anda.</p>
              <RouterLink to="/app/posttest?preview=1" class="eval-button">Mulai posttest</RouterLink>
            </section>
            <section v-else-if="!previewMode && d.post === null" class="eval-card eval-empty">
              <IonIcon :icon="statsChartOutline" aria-hidden="true" />
              <h2>Setiap langkah punya arti.</h2>
              <p>Ringkasan evaluasi tersedia setelah Anda menyelesaikan posttest.</p>
              <RouterLink to="/app/stages" class="eval-button">Lihat tahapan</RouterLink>
            </section>
            <section v-else-if="!previewMode && (d.scoresRedacted || d.pre === null)" class="eval-card eval-empty">
              <h2>Nilai belum tersedia</h2>
              <button class="eval-button" @click="learning.load">Muat ulang hasil</button>
            </section>
            <ScoreBoard v-else :name="auth.user?.name" :learning="d" :preview="previewMode ? preview.submission : null" />
          </div>
        </div>
      </template>
      <template v-else-if="page === 'account'">
        <section class="v3-card v3-account">
          <div class="v3-icon-tile lavender"><IonIcon :icon="personOutline" /></div>
          <h2>{{ auth.user?.name }}</h2>
          <p>{{ auth.user?.email }}</p>
          <span class="v3-badge">Peserta pembelajaran</span>
        </section>
        <section class="v3-card">
          <h2>Ruang belajar milik Anda</h2>
          <p>Nama dan email digunakan untuk mengenali akun serta menghubungkan progres belajar dan hasil evaluasi.</p>
          <div class="v3-callout">
            <IonIcon :icon="shieldCheckmarkOutline" />
            <p>Gunakan skenario fiktif saat berlatih. Jangan memasukkan identitas anak atau rincian kasus nyata.</p>
          </div>
        </section>
        <section class="v3-card">
          <h2>Memakai perangkat bersama?</h2>
          <p>Keluar dari akun setelah selesai menggunakan aplikasi.</p>
        </section>
      </template>
    </template>
    <RouterLink v-if="page === 'materials'" to="/app/home" class="materials-back">
      <IonIcon :icon="arrowBackOutline" aria-hidden="true" />
      Kembali ke beranda
    </RouterLink>
    <p v-if="previewMode" role="status">Hasil sementara terpisah dari progres peserta.</p>
  </PageFrame>
</template>
<script setup lang="ts">
import { runtimeConfig } from '@/config/runtime';
import { computed, onUnmounted } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { IonIcon, onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import {
  arrowBackOutline,
  arrowForwardOutline,
  checkmarkCircle,
  checkmarkOutline,
  checkmarkCircleOutline,
  lockClosedOutline,
  statsChartOutline,
  personOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import PageFrame from '@/components/v3/PageFrame.vue';
import { useLearningStore } from '@/stores/learning';
import { useAuthStore } from '@/stores/auth';
import ScoreBoard from '@/components/v3/ScoreBoard.vue';
import { useAssessmentPreviewStore } from '@/stores/assessment-preview';
defineProps<{ page: string }>();
const learning = useLearningStore();
const auth = useAuthStore();
const route = useRoute();
const allowPreview = import.meta.env.DEV && !runtimeConfig.cloud;
const preview = useAssessmentPreviewStore();
const previewMode = computed(() => allowPreview && route.path === '/app/results' && route.query.preview === '1');
const d = computed(() => learning.data);
const titles: Record<string, string> = {
  home: 'Beranda',
  stages: 'Tahapan',
  materials: 'Materi Pembelajaran',
  results: 'Hasil Evaluasi',
  account: 'Akun saya',
};
const descriptions: Record<string, string> = {
  home: 'Lihat posisi Anda dan lanjutkan tahap berikutnya.',
  stages: 'Perjalanan yang jelas, satu langkah demi satu langkah.',
  materials: 'Dua cara belajar, satu tujuan yang berarti.',
  results: 'Ruang untuk melihat kembali perjalanan Anda.',
  account: 'Kenali akun dan jaga ruang belajar Anda.',
};
const materialCompleted = computed(() => learning.content.media.filter((media) => !!d.value?.media[media.id]).length);
const progressGroups = computed(() => [
  { label: 'Pretest', values: [d.value?.pre != null] },
  { label: '2 Media', values: learning.content.media.map((media) => !!d.value?.media[media.id]) },
  { label: 'Simulasi', values: [!!d.value && d.value.ai !== 'pending'] },
  { label: 'Posttest', values: [d.value?.post != null] },
]);
const completed = computed(() => Math.round((learning.progress * 5) / 100));
const next = computed(() => {
  if (!d.value || d.value.pre === null) return { path: '/app/pretest', label: 'Mulai Pretest' };
  if (!learning.allMedia) return { path: '/app/materials', label: 'Lanjutkan Materi' };
  if (d.value.ai === 'pending') return { path: '/app/simulation', label: 'Pilih Simulasi AI' };
  if (d.value.post !== null) return { path: '/app/results', label: 'Lihat Hasil' };
  return { path: '/app/posttest', label: learning.postAvailable ? 'Mulai Posttest' : 'Lihat Jadwal Posttest' };
});
const scheduleLabel = computed(() => {
  if (d.value?.post != null) return 'Jawaban sudah dikirim. Lihat skor Anda di halaman Hasil.';
  if (learning.postAvailable) return 'Posttest sudah bisa dikerjakan.';
  const value = d.value?.schedule;
  if (!value || !Number.isFinite(Date.parse(value))) return 'Jadwal posttest belum ditentukan oleh peneliti.';
  return (
    new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: 'Asia/Jakarta',
    }).format(new Date(value)) + ' WIB'
  );
});
const countdownUnits = computed(() => {
  if (!learning.ready || d.value?.post != null || learning.postAvailable) return null;
  const scheduleTime = d.value?.schedule ? Date.parse(d.value.schedule) : Number.NaN;
  if (!Number.isFinite(scheduleTime)) return null;
  const secondsLeft = Math.max(0, Math.floor((scheduleTime - learning.now) / 1000));
  return [
    { label: 'Hari', value: String(Math.floor(secondsLeft / 86400)).padStart(2, '0') },
    { label: 'Jam', value: String(Math.floor((secondsLeft % 86400) / 3600)).padStart(2, '0') },
    { label: 'Mnt', value: String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0') },
    { label: 'Dtk', value: String(secondsLeft % 60).padStart(2, '0') },
  ];
});
const countdownLabel = computed(() => {
  const units = countdownUnits.value;
  if (!units) return '';
  return `Waktu menuju jadwal posttest: ${units.map(({ value, label }) => `${value} ${label}`).join(', ')}`;
});
const steps = computed(() => {
  const preDone = d.value?.pre != null;
  const postDone = d.value?.post != null;
  const aiDecided = !!d.value && d.value.ai !== 'pending';
  return [
    {
      title: 'Pretest',
      detail: 'Jawab sesuai pemahaman awal Anda sebelum mulai belajar.',
      path: '/app/pretest',
      done: preDone,
      locked: false,
      active: !preDone,
      status: preDone ? 'Selesai' : 'Aktif',
    },
    {
      title: 'Materi Pembelajaran',
      detail: preDone
        ? 'Pelajari modul dan video. Konfirmasikan setiap media setelah selesai.'
        : 'Selesaikan pretest untuk membuka dua media pembelajaran.',
      path: '/app/materials',
      done: learning.allMedia,
      locked: !preDone,
      active: preDone && !learning.allMedia,
      status: learning.allMedia ? 'Selesai' : preDone ? 'Aktif' : 'Terkunci',
    },
    {
      title: 'Simulasi AI · opsional',
      detail: learning.allMedia
        ? 'Berlatih dengan skenario fiktif atau pilih lewati untuk melanjutkan.'
        : 'Pilihan simulasi tersedia setelah kedua media selesai.',
      path: '/app/simulation',
      done: aiDecided,
      locked: !learning.allMedia,
      active: learning.allMedia && !aiDecided,
      status:
        d.value?.ai === 'skipped'
          ? 'Dilewati'
          : d.value?.ai === 'completed'
            ? 'Selesai'
            : learning.allMedia
              ? 'Aktif'
              : 'Terkunci',
    },
    {
      title: 'Posttest',
      detail:
        learning.ready || postDone
          ? scheduleLabel.value
          : 'Selesaikan kedua media dan tentukan pilihan simulasi terlebih dahulu.',
      path: '/app/posttest',
      done: postDone,
      locked: !learning.ready && !postDone,
      active: learning.ready && !postDone,
      status: postDone
        ? 'Selesai'
        : !learning.ready
          ? 'Terkunci'
          : learning.postAvailable
            ? 'Tersedia'
            : d.value?.schedule
              ? 'Menunggu waktu'
              : 'Menunggu jadwal',
    },
    {
      title: 'Hasil Evaluasi',
      detail: postDone
        ? 'Rangkaian selesai. Lihat ringkasan evaluasi dan pelajari materi kembali.'
        : 'Ringkasan evaluasi tersedia setelah posttest dikirim.',
      path: '/app/results',
      done: postDone,
      locked: !postDone && !runtimeConfig.designPreview,
      active: false,
      status: postDone ? 'Tersedia' : 'Terkunci',
    },
  ];
});
let clock: ReturnType<typeof setInterval> | undefined;
function stopClock(): void {
  clearInterval(clock);
}
onIonViewWillLeave(stopClock);
onUnmounted(stopClock);
onIonViewWillEnter(() => {
  stopClock();
  learning.load();
  clock = setInterval(learning.refreshClock, 1000);
});
</script>
