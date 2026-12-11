<template>
  <PageFrame :title="titles[page] || 'Administrasi'" :description="descriptions[page]" admin>
    <div class="v3-admin-identity">
      <span class="v3-badge">Admin · {{ auth.user?.email }}</span
      ><LogoutButton />
    </div>
    <template v-if="page === 'overview'"
      ><section class="v3-hero admin-hero">
        <div>
          <span class="v3-sticker">Gambaran hari ini</span>
          <h2>Pahami progres.<br /><span>Dampingi perjalanan.</span></h2>
          <p>Periksa kesiapan peserta dan tentukan jadwal posttest setelah seluruh prasyarat terpenuhi.</p>
          <RouterLink to="/admin/respondents" class="v3-button primary">Lihat data pengguna →</RouterLink>
        </div>
        <div class="v3-icon-tile lavender admin-art" aria-hidden="true"><IonIcon :icon="peopleOutline" /></div>
      </section>
      <div class="v3-stat-grid">
        <section v-for="stat in stats" :key="stat.label" class="v3-card">
          <p>{{ stat.label }}</p>
          <strong class="v3-score">{{ stat.value }}</strong>
        </section>
      </div>
      <section class="v3-card">
        <div class="v3-section-title">
          <h2>Siap dijadwalkan</h2>
          <RouterLink to="/admin/respondents">Semua pengguna →</RouterLink>
        </div>
        <p v-if="!readyPeople.length">Belum ada peserta yang siap dijadwalkan.</p>
        <button v-for="person in readyPeople" :key="person.id" class="v3-person-short" @click="openPerson(person)">
          <span class="v3-avatar">{{ person.name[0] }}</span><span
            ><strong>{{ person.name }}</strong
            ><small
              >Materi selesai · {{ person.learning.ai === 'skipped' ? 'Simulasi dilewati' : 'Simulasi selesai' }}</small
            ></span
          ><span class="v3-text-link">Atur jadwal →</span>
        </button>
      </section></template
    >
    <template v-else-if="page === 'respondents' || page === 'results'"
      ><section class="v3-card">
        <div class="v3-filters">
          <label class="v3-field"
            >Cari peserta<input v-model="search" type="search" placeholder="Nama atau email" /></label
          ><label class="v3-field"
            >Status<select v-model="filter">
              <option value="all">Semua status</option>
              <option value="ready">Siap dijadwalkan</option>
              <option value="learning">Sedang belajar</option>
              <option value="scheduled">Sudah dijadwalkan</option>
              <option value="done">Selesai</option>
            </select></label
          >
        </div>
        <p class="v3-muted">{{ filtered.length }} pengguna ditemukan</p>
      </section>
      <div v-if="!filtered.length" class="v3-card v3-empty">
        <h2>Tidak ada peserta yang cocok</h2>
        <p>Coba nama lain atau ubah filter.</p>
        <button
          class="v3-button"
          @click="
            search = '';
            filter = 'all';
          "
        >
          Hapus filter
        </button>
      </div>
      <section v-else class="v3-card v3-records">
        <div class="v3-record-head">
          <span>Peserta</span><span>{{ page === 'results' ? 'Pretest / Posttest' : 'Progres' }}</span
          ><span>Status</span><span>Tindakan</span>
        </div>
        <article v-for="person in filtered" :key="person.id" class="v3-record">
          <div>
            <h2>{{ person.name }}</h2>
            <p>{{ person.email }}</p>
          </div>
          <div>
            <small>{{ page === 'results' ? 'Pretest / Posttest' : 'Materi selesai' }}</small><strong>{{
              page === 'results'
                ? `${person.learning.pre ?? '—'} / ${person.learning.post ?? '—'}`
                : `${Object.values(person.learning.media).filter(Boolean).length} / 3 media`
            }}</strong>
          </div>
          <span class="v3-badge">{{ status(person) }}</span><button class="v3-button" @click="openPerson(person)">
            {{ page === 'results' ? 'Lihat hasil' : 'Lihat detail' }}
          </button>
        </article>
      </section></template
    >
    <template v-else-if="page === 'export'"
      ><section class="v3-card v3-export">
        <div class="v3-icon-tile lavender"><IonIcon :icon="downloadOutline" /></div>
        <span class="v3-kicker">Data dalam satu tempat</span>
        <h2>Siapkan data untuk analisis.</h2>
        <p>
          Unduh daftar peserta beserta progres materi, pilihan simulasi, jadwal, dan skor evaluasi dalam format CSV.
        </p>
        <div class="v3-callout">
          <IonIcon :icon="shieldCheckmarkOutline" />
          <p>Transkrip percakapan tidak disertakan. Simpan berkas dengan akses terbatas sesuai kebutuhan penelitian.</p>
        </div>
        <dl>
          <div>
            <dt>Jumlah peserta</dt>
            <dd>{{ people.length }}</dd>
          </div>
          <div>
            <dt>Format</dt>
            <dd>CSV · UTF-8</dd>
          </div>
          <div>
            <dt>Zona waktu</dt>
            <dd>WIB (Asia/Jakarta)</dd>
          </div>
        </dl>
        <button class="v3-button primary" :disabled="!people.length || exporting" @click="download">
          {{ exporting ? 'Menyiapkan berkas…' : 'Unduh data CSV' }}<IonIcon :icon="downloadOutline" />
        </button>
        <p v-if="notice" role="status">{{ notice }}</p>
      </section></template
    >
    <IonModal :is-open="selected !== null" @did-dismiss="selected = null"
      ><IonHeader
        ><IonToolbar
          ><IonTitle>Detail peserta</IonTitle
          ><IonButtons slot="end"><IonButton @click="selected = null">Tutup</IonButton></IonButtons></IonToolbar
        ></IonHeader
      ><IonContent
        ><div v-if="selected" class="session-page v3-page">
          <p class="v3-kicker">Data pengguna</p>
          <h1>{{ selected.name }}</h1>
          <p>{{ selected.email }}</p>
          <span class="v3-badge">{{ status(selected) }}</span>
          <div class="v3-grid">
            <section class="v3-card lavender">
              <h2>Pretest</h2>
              <strong class="v3-score">{{ selected.learning.pre ?? '—' }}</strong>
            </section>
            <section class="v3-card mint">
              <h2>Posttest</h2>
              <strong class="v3-score">{{ selected.learning.post ?? '—' }}</strong>
            </section>
          </div>
          <section class="v3-card">
            <h2>Progres pembelajaran</h2>
            <p v-for="media in learningContent.media" :key="media.id">
              {{ selected.learning.media[media.id] ? '✓' : '○' }} {{ media.title }}
            </p>
            <p>
              Simulasi:
              {{
                selected.learning.ai === 'pending'
                  ? 'Belum diputuskan'
                  : selected.learning.ai === 'skipped'
                    ? 'Dilewati'
                    : 'Selesai'
              }}
            </p>
          </section>
          <form class="v3-card v3-stack" @submit.prevent="saveSchedule">
            <h2>Atur jadwal posttest</h2>
            <p v-if="!canSchedule(selected)">
              Materi wajib dan pilihan simulasi harus selesai sebelum jadwal ditentukan.
            </p>
            <p v-else>Gunakan waktu WIB (Asia/Jakarta).</p>
            <label class="v3-field"
              >Tanggal dan waktu WIB<input
                v-model="schedule"
                type="datetime-local"
                required
                :disabled="!canSchedule(selected) || selected.learning.post !== null"
            /></label>
            <p v-if="scheduleError" class="v3-error" role="alert">{{ scheduleError }}</p>
            <button class="v3-button primary" :disabled="!canSchedule(selected) || selected.learning.post !== null">
              Simpan jadwal
            </button>
            <p v-if="scheduleNotice" role="status">{{ scheduleNotice }}</p>
          </form>
        </div></IonContent
      ></IonModal
    >
  </PageFrame>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import {
  IonIcon,
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  onIonViewWillEnter,
} from '@ionic/vue';
import { peopleOutline, downloadOutline, shieldCheckmarkOutline } from 'ionicons/icons';
import PageFrame from '@/components/v3/PageFrame.vue';
import LogoutButton from '@/components/layout/LogoutButton.vue';
import { learningContent, learningService, type Participant } from '@/services/learning';
import { useAuthStore } from '@/stores/auth';
defineProps<{ page: string }>();
const auth = useAuthStore();
const titles: Record<string, string> = {
  overview: 'Dashboard',
  respondents: 'Data Pengguna',
  results: 'Hasil Tes',
  export: 'Ekspor Data',
};
const descriptions: Record<string, string> = {
  overview: 'Setiap peserta, setiap langkah, tetap terpantau.',
  respondents: 'Periksa kesiapan dan dampingi progres peserta.',
  results: 'Tinjau evaluasi awal dan akhir peserta.',
  export: 'Data yang tertata untuk kebutuhan penelitian.',
};
const people = ref<Participant[]>([]);
const search = ref('');
const filter = ref('all');
const selected = ref<Participant | null>(null);
const schedule = ref('');
const scheduleError = ref('');
const scheduleNotice = ref('');
const notice = ref('');
const exporting = ref(false);
const canSchedule = (p: Participant): boolean =>
  p.learning.pre !== null && Object.values(p.learning.media).every(Boolean) && p.learning.ai !== 'pending';
const status = (p: Participant): string =>
  p.learning.post !== null
    ? 'Selesai'
    : p.learning.schedule
      ? 'Sudah dijadwalkan'
      : canSchedule(p)
        ? 'Siap dijadwalkan'
        : 'Sedang belajar';
const readyPeople = computed(() =>
  people.value.filter((p) => canSchedule(p) && !p.learning.schedule && p.learning.post === null),
);
const filtered = computed(() =>
  people.value.filter(
    (p) =>
      `${p.name} ${p.email}`.toLowerCase().includes(search.value.toLowerCase()) &&
      (filter.value === 'all' ||
        (filter.value === 'ready' && readyPeople.value.some((r) => r.id === p.id)) ||
        (filter.value === 'learning' && !canSchedule(p)) ||
        (filter.value === 'scheduled' && !!p.learning.schedule && p.learning.post === null) ||
        (filter.value === 'done' && p.learning.post !== null)),
  ),
);
const stats = computed(() => [
  { label: 'Total pengguna', value: people.value.length },
  { label: 'Siap dijadwalkan', value: readyPeople.value.length },
  { label: 'Posttest selesai', value: people.value.filter((p) => p.learning.post !== null).length },
  { label: 'Materi selesai', value: people.value.filter((p) => Object.values(p.learning.media).every(Boolean)).length },
]);
function load(): void {
  people.value = learningService.list();
}
function openPerson(person: Participant): void {
  selected.value = person;
  schedule.value = person.learning.schedule
    ? new Date(Date.parse(person.learning.schedule) + 7 * 3600000).toISOString().slice(0, 16)
    : '';
  scheduleError.value = '';
  scheduleNotice.value = '';
}
function saveSchedule(): void {
  if (!selected.value) return;
  scheduleError.value = '';
  try {
    learningService.schedule(selected.value.id, schedule.value + ':00+07:00');
    selected.value.learning.schedule = schedule.value + ':00+07:00';
    load();
    scheduleNotice.value = 'Jadwal posttest diperbarui.';
  } catch (cause) {
    scheduleError.value = cause instanceof Error ? cause.message : 'Jadwal belum dapat diperbarui.';
  }
}
function download(): void {
  exporting.value = true;
  try {
    const cell = (value: string | number | null): string =>
      '"' +
      String(value ?? '')
        .replace(/^[=+@-]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    const rows = [
      ['Nama', 'Email', 'Pretest', 'Posttest', 'Modul', 'Video', 'E-poster', 'Simulasi', 'Jadwal ISO'],
      ...people.value.map((p) => [
        p.name,
        p.email,
        p.learning.pre,
        p.learning.post,
        String(p.learning.media.module),
        String(p.learning.media.video),
        String(p.learning.media.poster),
        p.learning.ai,
        p.learning.schedule,
      ]),
    ];
    const url = URL.createObjectURL(
      new Blob(['\uFEFF' + rows.map((row) => row.map(cell).join(',')).join('\r\n')], {
        type: 'text/csv;charset=utf-8',
      }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'data-pembelajaran.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notice.value = 'Berkas CSV telah disiapkan untuk diunduh.';
  } catch {
    notice.value = 'Berkas belum dapat disiapkan. Silakan coba lagi.';
  } finally {
    exporting.value = false;
  }
}
onIonViewWillEnter(load);
</script>
