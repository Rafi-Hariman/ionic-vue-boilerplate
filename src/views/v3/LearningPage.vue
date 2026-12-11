<template>
  <PageFrame :title="titles[page] || 'Ruang belajar'" :description="descriptions[page]">
    <div v-if="learning.error" class="v3-card">
      <p role="alert">{{ learning.error }}</p>
      <button class="v3-button" @click="learning.load">Coba lagi</button>
    </div>
    <template v-else-if="d">
      <template v-if="page === 'home'">
        <section class="v3-hero">
          <div>
            <span class="v3-sticker">Selangkah lebih peduli</span>
            <h2>Belajar hari ini.<br /><span>Melindungi esok.</span></h2>
            <p>Mulai dari pemahaman, tumbuhkan lingkungan yang aman bagi si kecil. Lanjutkan sesuai ritme Anda.</p>
            <RouterLink :to="next.path" class="v3-button primary"
              >{{ next.label }}<IonIcon :icon="arrowForwardOutline"
            /></RouterLink>
          </div>
          <div class="journey-art" aria-hidden="true">
            <div class="art-ring"></div>
            <div class="art-book">
              <IonIcon :icon="bookOutline" /><span>Ruang untuk<br />bertumbuh.</span>
            </div>
            <span class="art-spark">+</span>
            <div class="art-heart"><IonIcon :icon="heartOutline" /></div>
          </div>
        </section>
        <section class="v3-card v3-progress-card">
          <div class="v3-row">
            <div>
              <p class="v3-kicker">Perjalanan Anda</p>
              <h2>Sedikit demi sedikit, terus bertumbuh.</h2>
            </div>
            <strong class="v3-percentage">{{ learning.progress }}%</strong>
          </div>
          <progress :value="learning.progress" max="100" aria-label="Progres pembelajaran"></progress>
          <p>{{ completed }} dari 6 langkah selesai</p>
        </section>
        <section>
          <div class="v3-section-title">
            <h2>Langkah berikutnya</h2>
            <RouterLink to="/app/stages">Semua tahapan <IonIcon :icon="arrowForwardOutline" /></RouterLink>
          </div>
          <div class="v3-grid">
            <RouterLink to="/app/stages" class="v3-card v3-feature lavender"
              ><IonIcon :icon="clipboardOutline" /><span class="v3-kicker">Alur pembelajaran</span>
              <h3>Satu langkah pada waktunya</h3>
              <p>Lihat posisi Anda dan apa yang perlu diselesaikan selanjutnya.</p>
              <span class="v3-text-link">Lihat tahapan →</span></RouterLink
            ><RouterLink to="/app/materials" class="v3-card v3-feature mint"
              ><IonIcon :icon="bookOutline" /><span class="v3-kicker">Bekal untuk pendidik</span>
              <h3>Belajar dengan cara Anda</h3>
              <p>Modul, video, dan ringkasan visual dalam satu tempat.</p>
              <span class="v3-text-link">Jelajahi materi →</span></RouterLink
            >
          </div>
        </section>
      </template>
      <template v-else-if="page === 'stages'"
        ><section class="v3-card v3-progress-card">
          <div class="v3-row">
            <h2>Perjalanan belajar Anda</h2>
            <strong>{{ learning.progress }}%</strong>
          </div>
          <progress :value="learning.progress" max="100" aria-label="Progres pembelajaran"></progress>
          <p>Tahap terbuka setelah langkah sebelumnya selesai. Materi tetap dapat dibaca kembali.</p>
        </section>
        <ol class="v3-timeline">
          <li v-for="(step, i) in steps" :key="step.title" class="v3-card">
            <span class="v3-step-number" :class="step.done ? 'mint' : 'lavender'"
              ><IonIcon v-if="step.done" :icon="checkmarkOutline" /><span v-else>{{ i + 1 }}</span></span
            >
            <div>
              <span class="v3-badge">{{ step.done ? 'Selesai' : step.locked ? 'Terkunci' : 'Tersedia' }}</span>
              <h2>{{ step.title }}</h2>
              <p>{{ step.detail }}</p>
              <RouterLink :to="step.path" class="v3-text-link"
                >{{ step.locked ? 'Lihat prasyarat' : step.done ? 'Lihat kembali' : 'Buka tahap' }} →</RouterLink
              >
            </div>
          </li>
        </ol></template
      >
      <template v-else-if="page === 'materials'"
        ><div v-if="d.pre === null" class="v3-callout">
          <IonIcon :icon="lockClosedOutline" />
          <div>
            <h2>Mulai dari pretest</h2>
            <p>Selesaikan pretest untuk membuka seluruh materi pembelajaran.</p>
            <RouterLink to="/app/pretest" class="v3-text-link">Buka pretest →</RouterLink>
          </div>
        </div>
        <div class="v3-media-grid">
          <RouterLink
            v-for="media in learning.content.media"
            :key="media.id"
            :to="`/app/materials/${media.id}`"
            class="v3-card v3-media-card"
            ><div class="v3-media-cover" :class="media.color">
              <IonIcon :icon="mediaIcons[media.id]" /><span class="v3-badge">{{ media.tag }}</span>
            </div>
            <div class="v3-media-copy">
              <span class="v3-kicker">{{
                d.media[media.id]
                  ? 'Selesai dipelajari'
                  : d.pre === null
                    ? 'Selesaikan pretest dahulu'
                    : 'Siap dipelajari'
              }}</span>
              <h2>{{ media.title }}</h2>
              <p>{{ media.detail }}</p>
              <span class="v3-text-link">{{ d.media[media.id] ? 'Pelajari kembali' : 'Buka materi' }} →</span>
            </div></RouterLink
          >
        </div>
        <div v-if="learning.allMedia" class="v3-callout mint">
          <IonIcon :icon="checkmarkCircleOutline" />
          <div>
            <h2>Semua materi sudah dipelajari</h2>
            <p>Anda dapat mengikuti atau melewati Simulasi AI.</p>
            <RouterLink to="/app/simulation" class="v3-text-link">Lanjut ke simulasi →</RouterLink>
          </div>
        </div></template
      >
      <template v-else-if="page === 'results'"
        ><section v-if="d.post === null" class="v3-card v3-empty">
          <div class="v3-icon-tile lavender"><IonIcon :icon="statsChartOutline" /></div>
          <h2>Setiap langkah punya arti.</h2>
          <p>Ringkasan evaluasi tersedia setelah Anda menyelesaikan posttest.</p>
          <RouterLink to="/app/stages" class="v3-button primary">Lihat tahapan</RouterLink>
        </section>
        <template v-else
          ><section class="v3-card">
            <span class="v3-sticker">Rangkaian selesai</span>
            <h2 class="v3-result-title">Terima kasih sudah bertumbuh bersama.</h2>
            <p>Anda telah menyelesaikan rangkaian pembelajaran. Materi tetap tersedia untuk dipelajari kembali.</p>
          </section>
          <div v-if="appConfig.showScoreToRespondent" class="v3-grid">
            <div class="v3-card">
              <p>Pretest</p>
              <strong class="v3-score">{{ d.pre }}</strong>
            </div>
            <div class="v3-card mint">
              <p>Posttest</p>
              <strong class="v3-score">{{ d.post }}</strong>
            </div>
          </div>
          <div v-else class="v3-callout">
            <IonIcon :icon="shieldCheckmarkOutline" />
            <p>Hasil evaluasi dikelola peneliti sesuai pengaturan penelitian.</p>
          </div>
          <RouterLink to="/app/materials" class="v3-button primary">Pelajari materi kembali</RouterLink></template
        ></template
      >
      <template v-else-if="page === 'account'"
        ><section class="v3-card v3-account">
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
          <LogoutButton /></section
      ></template>
    </template>
  </PageFrame>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { IonIcon, onIonViewWillEnter } from '@ionic/vue';
import {
  arrowForwardOutline,
  bookOutline,
  heartOutline,
  clipboardOutline,
  checkmarkOutline,
  checkmarkCircleOutline,
  lockClosedOutline,
  statsChartOutline,
  personOutline,
  shieldCheckmarkOutline,
  playCircleOutline,
  imageOutline,
} from 'ionicons/icons';
import PageFrame from '@/components/v3/PageFrame.vue';
import LogoutButton from '@/components/layout/LogoutButton.vue';
import { useLearningStore } from '@/stores/learning';
import { useAuthStore } from '@/stores/auth';
import { appConfig } from '@/config/app';
defineProps<{ page: string }>();
const learning = useLearningStore();
const auth = useAuthStore();
const d = computed(() => learning.data);
const titles: Record<string, string> = {
  home: 'Halo, selamat datang.',
  stages: 'Tahapan',
  materials: 'Materi',
  results: 'Hasil belajar',
  account: 'Akun saya',
};
const descriptions: Record<string, string> = {
  home: 'Ada hal baik yang bisa dimulai hari ini.',
  stages: 'Perjalanan yang jelas, satu langkah demi satu langkah.',
  materials: 'Tiga cara belajar, satu tujuan yang berarti.',
  results: 'Ruang untuk melihat kembali perjalanan Anda.',
  account: 'Kenali akun dan jaga ruang belajar Anda.',
};
const mediaIcons = { module: bookOutline, video: playCircleOutline, poster: imageOutline };
const completed = computed(() => Math.round((learning.progress * 6) / 100));
const next = computed(() =>
  !d.value || d.value.pre === null
    ? { path: '/app/pretest', label: 'Mulai perjalanan' }
    : !learning.allMedia
      ? { path: '/app/materials', label: 'Lanjutkan belajar' }
      : d.value.ai === 'pending'
        ? { path: '/app/simulation', label: 'Lihat simulasi' }
        : d.value.post === null
          ? { path: '/app/posttest', label: 'Lihat posttest' }
          : { path: '/app/results', label: 'Lihat hasil belajar' },
);
const steps = computed(() => [
  {
    title: 'Pretest',
    detail: 'Kenali pemahaman awal Anda sebelum mulai belajar.',
    path: '/app/pretest',
    done: d.value?.pre !== null,
    locked: false,
  },
  {
    title: 'Materi pembelajaran',
    detail: 'Pelajari modul, video, dan e-poster hingga selesai.',
    path: '/app/materials',
    done: learning.allMedia,
    locked: d.value?.pre === null,
  },
  {
    title: 'Simulasi AI',
    detail: 'Latihan skenario fiktif. Anda juga dapat memilih melewati tahap ini.',
    path: '/app/simulation',
    done: d.value?.ai !== 'pending',
    locked: !learning.allMedia,
  },
  {
    title: 'Posttest',
    detail: d.value?.schedule
      ? 'Jadwal tersedia. Buka halaman untuk melihat waktu pelaksanaan.'
      : 'Peneliti menentukan jadwal setelah materi dan pilihan simulasi selesai.',
    path: '/app/posttest',
    done: d.value?.post !== null,
    locked: !learning.postAvailable,
  },
]);
onIonViewWillEnter(() => learning.load());
</script>
