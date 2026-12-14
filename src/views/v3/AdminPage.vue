<template>
  <PageFrame :title="titles[page] || 'Administrasi'" admin :dashboard="isOverview" :results="page === 'results'">
    <template #actions>
      <div class="tamara-admin-page-actions">
        <button
          type="button"
          class="tamara-admin-action"
          :disabled="loading || exporting || savingSchedule || savingMode"
          @click="load"
        >
          <IonIcon :class="{ 'admin-spin': loading }" :icon="refreshOutline" aria-hidden="true" />
          {{ loading ? 'Memuat…' : 'Perbarui data' }}
        </button>
        <button
          v-if="page === 'results'"
          type="button"
          class="tamara-admin-action is-primary"
          :disabled="!people.length || exporting || loading"
          @click="download"
        >
          <IonIcon :class="{ 'admin-download': exporting }" :icon="downloadOutline" aria-hidden="true" />
          {{ exporting ? 'Menyiapkan XLSX…' : 'Ekspor XLSX' }}
        </button>
      </div>
    </template>
    <p v-if="isOverview" class="v3-admin-dashboard-intro tamara-admin-intro">
      Ringkasan progres belajar dan penyelesaian tahapan peserta.
    </p>
    <p v-else-if="isSettings" class="tamara-admin-intro">Atur waktu akses posttest untuk seluruh peserta.</p>
    <p v-else-if="immediatePosttest" class="tamara-admin-intro">
      Posttest langsung tersedia setelah materi dan pilihan simulasi selesai. Jadwal tersimpan tidak membatasi akses.
    </p>
    <p v-else class="tamara-admin-intro">Posttest terbuka 7 hari setelah keputusan simulasi. Peserta yang sudah memulai tetap bisa melanjutkan.</p>
    <section v-if="isSettings" class="mode-card" aria-labelledby="mode-title">
      <div>
        <h2 id="mode-title">
          Mode Demo
        </h2>
        <p id="mode-description">
          {{
            !settings
              ? loading ? 'Memuat pengaturan…' : 'Pengaturan belum tersedia. Coba muat ulang data.'
              : immediatePosttest
                ? 'Aktif. Peserta bisa langsung mengikuti posttest setelah menyelesaikan atau melewati simulasi.'
                : 'Mode Penelitian aktif. Posttest terbuka 7 hari setelah peserta menyelesaikan atau melewati simulasi.'
          }}
        </p>
        <p v-if="modeError" role="alert" class="v3-error">{{ modeError }}</p>
      </div>
      <button
        class="mode-switch"
        type="button"
        role="switch"
        aria-label="Mode Demo"
        aria-describedby="mode-description"
        :aria-checked="immediatePosttest"
        :disabled="!settings || loading || savingMode"
        @click="changeMode"
      >
        <span aria-hidden="true"></span>
      </button>
    </section>
    <section v-if="loadError" class="v3-card">
      <p class="v3-error" role="alert">{{ loadError }}</p>
      <button class="v3-button" :disabled="loading || savingMode" @click="load">Coba lagi</button>
    </section>
    <AdminSkeleton v-if="!isSettings && loading && !settings" :overview="isOverview" />
    <template v-else-if="settings && isOverview">
      <div class="tamara-admin-stat-grid" aria-label="Ringkasan peserta">
        <section v-for="stat in stats" :key="stat.label" class="tamara-admin-stat" :class="'tone-' + stat.tone">
          <div class="tamara-admin-stat-top">
            <span>{{ stat.label }}</span>
            <span class="tamara-admin-stat-icon" aria-hidden="true"><IonIcon :icon="stat.icon" /></span>
          </div>
          <strong>{{ stat.value }}</strong>
          <small>{{ stat.description }}</small>
        </section>
      </div>
      <div class="tamara-admin-chart-grid">
        <section class="v3-card tamara-admin-chart-card">
          <header class="tamara-admin-card-heading">
            <div>
              <h2>Progres tahapan belajar</h2>
              <p>Jumlah peserta yang telah menyelesaikan setiap tahap.</p>
            </div>
            <span class="tamara-admin-chart-mark" aria-hidden="true"><IonIcon :icon="statsChartOutline" /></span>
          </header>
          <div v-if="people.length" class="tamara-admin-stage-list">
            <div v-for="stage in stageProgress" :key="stage.label" class="tamara-admin-stage">
              <div class="tamara-admin-stage-heading">
                <span>{{ stage.label }}</span>
                <strong
                  >{{ stage.count }} <small>dari {{ people.length }}</small></strong
                >
              </div>
              <div
                class="tamara-admin-progress-track"
                role="progressbar"
                :aria-label="stage.label + ', ' + stage.count + ' dari ' + people.length + ' peserta'"
                :aria-valuenow="stage.count"
                aria-valuemin="0"
                :aria-valuemax="people.length"
              >
                <span :class="'tone-' + stage.tone" :style="{ width: stage.percent + '%' }"></span>
              </div>
              <small class="tamara-admin-stage-percent">{{ stage.percent }}%</small>
            </div>
          </div>
          <p v-else class="tamara-admin-empty-state">Belum ada data peserta untuk ditampilkan.</p>
        </section>
        <section class="v3-card tamara-admin-chart-card">
          <header class="tamara-admin-card-heading">
            <div>
              <h2>Status peserta</h2>
              <p>Peserta dikelompokkan berdasarkan tahap terakhirnya.</p>
            </div>
            <span class="tamara-admin-chart-mark is-soft" aria-hidden="true"><IonIcon :icon="peopleOutline" /></span>
          </header>
          <div v-if="people.length" class="tamara-admin-status-list">
            <div v-for="item in statusCounts" :key="item.label" class="tamara-admin-status-row">
              <span class="tamara-admin-status-dot" :class="'tone-' + item.tone" aria-hidden="true"></span>
              <span>{{ item.label }}</span>
              <strong>{{ item.value }}</strong>
            </div>
          </div>
          <p v-else class="tamara-admin-empty-state">Belum ada data peserta untuk ditampilkan.</p>
        </section>
      </div>
    </template>
    <section v-else-if="settings && page === 'results'" class="tamara-admin-results-content" aria-label="Hasil peserta">
      <div class="v3-card tamara-admin-results-toolbar">
        <label class="tamara-admin-search">
          <IonIcon :icon="searchOutline" aria-hidden="true" />
          <span class="visually-hidden">Cari peserta berdasarkan nama atau email</span>
          <input v-model="search" type="search" placeholder="Cari nama atau email" />
        </label>
        <label class="tamara-admin-status-filter">
          <span class="visually-hidden">Filter status peserta</span>
          <IonSelect v-model="filter" interface="popover" :interface-options="{ animated: !reducedMotion() }" aria-label="Filter status peserta">
            <IonSelectOption value="all">Semua status</IonSelectOption>
            <IonSelectOption value="ready">{{ readyLabel }}</IonSelectOption>
            <IonSelectOption value="learning">Sedang belajar</IonSelectOption>
            <IonSelectOption v-if="!immediatePosttest" value="manual">Siap dijadwalkan</IonSelectOption>
            <IonSelectOption v-if="!immediatePosttest" value="scheduled">Sudah dijadwalkan</IonSelectOption>
            <IonSelectOption value="done">Selesai</IonSelectOption>
          </IonSelect>
        </label>
        <p class="tamara-admin-results-count" role="status" aria-live="polite">
          {{ filtered.length }} dari {{ people.length }} peserta
        </p>
      </div>
      <p class="tamara-admin-export-note">
        XLSX memuat rekap peserta dan jawaban pre-test serta post-test. Transkrip simulasi tidak disertakan.
      </p>
      <p v-if="notice" role="status">{{ notice }}</p>
      <section v-if="!filtered.length" class="v3-card tamara-admin-empty-results">
        <h2>{{ people.length ? 'Tidak ada peserta yang cocok' : 'Belum ada hasil peserta' }}</h2>
        <p>
          {{
            people.length
              ? 'Coba nama lain atau ubah filter.'
              : 'Data akan muncul setelah peserta mulai menggunakan aplikasi.'
          }}
        </p>
        <button
          v-if="people.length && (search || filter !== 'all')"
          type="button"
          class="tamara-admin-action"
          @click="
            search = '';
            filter = 'all';
          "
        >
          Hapus filter
        </button>
      </section>
      <section
        v-else
        ref="resultsTable"
        class="v3-card tamara-admin-results-table-card"
        aria-label="Tabel hasil peserta"
        tabindex="-1"
      >
        <div class="tamara-admin-results-table-scroll">
          <table class="tamara-admin-results-table">
            <thead>
              <tr>
                <th scope="col">No.</th>
                <th scope="col">Peserta</th>
                <th scope="col">Pre-test</th>
                <th scope="col">Post-test</th>
                <th scope="col">Jadwal post-test</th>
                <th scope="col">Status</th>
                <th scope="col" class="tamara-admin-action-heading">Aksi</th>
              </tr>
            </thead>
            <tbody :key="currentPage">
              <tr v-for="(person, index) in visiblePeople" :key="person.id">
                <td class="tamara-admin-number" data-label="No.">{{ pageOffset + index + 1 }}</td>
                <td class="tamara-admin-results-person" data-label="Peserta">
                  <strong>{{ person.name }}</strong>
                  <small>{{ person.email }}</small>
                </td>
                <td class="tamara-admin-results-score" data-label="Pre-test">
                  <strong>{{ person.learning.pre ?? '—' }}</strong>
                  <small v-if="person.learning.pre !== null">Pengetahuan · skala 0–100</small>
                  <small v-if="person.learning.submissions.pretest?.attitudeScore != null"
                    >Sikap · {{ person.learning.submissions.pretest.attitudeScore }} / 40</small
                  >
                  <small v-if="person.learning.pre !== null && !person.learning.submissions.pretest"
                    >Versi instrumen sebelumnya; rincian skor tidak tersedia.</small
                  >
                </td>
                <td class="tamara-admin-results-score" data-label="Post-test">
                  <strong>{{ person.learning.post ?? '—' }}</strong>
                  <small v-if="person.learning.post !== null">Pengetahuan · skala 0–100</small>
                  <small v-if="person.learning.submissions.posttest?.attitudeScore != null"
                    >Sikap · {{ person.learning.submissions.posttest.attitudeScore }} / 40</small
                  >
                  <small v-if="person.learning.post !== null && !person.learning.submissions.posttest"
                    >Versi instrumen sebelumnya; rincian skor tidak tersedia.</small
                  >
                </td>
                <td class="tamara-admin-results-schedule" data-label="Jadwal post-test">
                  {{ immediatePosttest ? 'Tanpa jeda' : person.learning.schedule ? scheduleLabel(person.learning.schedule) : 'Belum diatur' }}
                </td>
                <td class="tamara-admin-results-status-cell" data-label="Status">
                  <span
                    class="v3-admin-table-status"
                    :class="{
                      'is-done': status(person) === 'Selesai',
                      'is-scheduled': status(person) === 'Sudah dijadwalkan',
                      'is-ready': status(person) === readyLabel,
                      'is-learning': status(person) === 'Sedang belajar',
                    }"
                  >
                    <IonIcon :icon="statusIcon(person)" aria-hidden="true" />{{ status(person) }}
                  </span>
                </td>
                <td class="tamara-admin-results-action-cell" data-label="Aksi">
                  <button
                    type="button"
                    class="tamara-admin-row-action"
                    :aria-label="actionLabel(person) + ' untuk ' + person.name"
                    :title="actionLabel(person)"
                    aria-haspopup="dialog"
                    @click="openPerson(person)"
                  >
                    <IonIcon :icon="canEditSchedule(person) ? pencil : eyeOutline" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <footer class="tamara-admin-results-footer">
          <label>
            Baris per halaman
            <IonSelect v-model="pageSize" interface="popover" :interface-options="{ animated: !reducedMotion() }" aria-label="Baris per halaman">
              <IonSelectOption v-for="size in [10, 25, 50]" :key="size" :value="size">{{ size }}</IonSelectOption>
            </IonSelect>
          </label>
          <p role="status">{{ pageOffset + 1 }}–{{ pageOffset + visiblePeople.length }} dari {{ filtered.length }} peserta</p>
          <nav aria-label="Halaman hasil peserta">
            <button
              type="button"
              class="tamara-admin-row-action"
              aria-label="Halaman sebelumnya"
              :disabled="currentPage === 1"
              @click="goToPage(currentPage - 1)"
            >
              <IonIcon :icon="chevronBackOutline" aria-hidden="true" />
            </button>
            <span>Halaman {{ currentPage }} dari {{ pageCount }}</span>
            <button
              type="button"
              class="tamara-admin-row-action"
              aria-label="Halaman berikutnya"
              :disabled="currentPage === pageCount"
              @click="goToPage(currentPage + 1)"
            >
              <IonIcon :icon="chevronForwardOutline" aria-hidden="true" />
            </button>
          </nav>
        </footer>
      </section>
    </section>
    <IonToast
      :animated="!reducedMotion()"
      :is-open="!!scheduleNotice"
      :message="scheduleNotice"
      :duration="3500"
      @did-dismiss="scheduleNotice = ''"
    />
    <IonModal
      :animated="!reducedMotion()"
      :can-dismiss="!savingSchedule"
      class="admin-theme tamara-modal tamara-modal-participant"
      aria-labelledby="participant-dialog-title"
      :is-open="selected !== null && !closing"
      @did-dismiss="selected = null"
    >
      <header class="tamara-modal-header">
        <h1 id="participant-dialog-title" class="tamara-modal-title">Detail peserta</h1>
      </header>
      <IonContent>
        <div v-if="selected" class="tamara-modal-body v3-page v3-admin">
          <div class="tamara-participant-info">
            <div>
              <h2>{{ selected.name }}</h2>
              <p>{{ selected.email }}</p>
            </div>
            <span class="v3-badge">{{ status(selected) }}</span>
          </div>
          <form id="participant-schedule" class="v3-card v3-stack" @submit.prevent="saveSchedule">
            <h2>{{ scheduleLocked ? 'Jadwal post-test' : actionLabel(selected) + ' post-test' }}</h2>
            <p v-if="immediatePosttest">Peserta dapat mengikuti posttest setelah menyelesaikan materi dan menentukan pilihan simulasi, tanpa menunggu jadwal.</p>
            <p v-else-if="!canSchedule(selected)">
              Materi wajib dan pilihan simulasi harus selesai sebelum jadwal ditentukan.
            </p>
            <p v-else-if="selected.learning.post !== null">Posttest sudah selesai. Jadwal tidak dapat diubah.</p>
            <p v-else-if="hasPosttestStarted(selected)">Post-test sudah dimulai. Jadwal tidak dapat diubah.</p>
            <p v-else-if="selected.learning.aiDecidedAt">Posttest terbuka otomatis 7 hari setelah keputusan simulasi.</p>
            <p v-else>Gunakan waktu WIB (Asia/Jakarta).</p>
            <p v-if="!immediatePosttest && selected.learning.schedule">
              Jadwal saat ini {{ scheduleLabel(selected.learning.schedule) }}.<span v-if="!scheduleLocked"> Perubahan akan dicatat.</span>
            </p>
            <label v-if="!scheduleLocked" class="v3-field"
              >Tanggal dan waktu WIB<input
                v-model="schedule"
                type="datetime-local"
                required
                :disabled="scheduleLocked || savingSchedule"
            /></label>
            <p v-if="scheduleError" ref="scheduleErrorMessage" class="v3-error" role="alert" tabindex="-1">
              {{ scheduleError }}
            </p>
          </form>
          <details class="tamara-disclosure">
            <summary>
              <IonIcon :icon="chevronForwardOutline" aria-hidden="true" />
              Pre-test<span>{{ selected.learning.pre ?? 'Belum dikirim' }}</span>
            </summary>
            <AssessmentResult
              title="Pre-test"
              :legacy-score="selected.learning.pre"
              :submission="selected.learning.submissions.pretest"
              :questions="learningContent.assessment.questions"
              :instrument-version="learningContent.assessment.version"
            />
          </details>
          <details class="tamara-disclosure">
            <summary>
              <IonIcon :icon="chevronForwardOutline" aria-hidden="true" />
              Post-test<span>{{ selected.learning.post ?? 'Belum dikirim' }}</span>
            </summary>
            <AssessmentResult
              title="Post-test"
              :legacy-score="selected.learning.post"
              :submission="selected.learning.submissions.posttest"
              :questions="learningContent.assessment.questions"
              :instrument-version="learningContent.assessment.version"
            />
          </details>
          <details v-if="comparison" class="tamara-disclosure">
            <summary>
              <IonIcon :icon="chevronForwardOutline" aria-hidden="true" />
              Perubahan skor<span>{{ comparison.knowledge > 0 ? '+' : '' }}{{ comparison.knowledge }}</span>
            </summary>
            <div class="tamara-disclosure-body">
              <p>Pengetahuan: {{ changeLabel(comparison.knowledge) }} poin pada skala 0–100.</p>
              <p v-if="comparison.attitude !== null">Sikap: {{ changeLabel(comparison.attitude) }} poin pada rentang 10–40.</p>
              <p class="v3-muted">Perubahan dihitung untuk bagian yang sama pada kedua tes.</p>
            </div>
          </details>
          <details class="tamara-disclosure">
            <summary>
              <IonIcon :icon="chevronForwardOutline" aria-hidden="true" />
              Progres pembelajaran
            </summary>
            <div class="tamara-disclosure-body">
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
            </div>
          </details>
          <details v-if="selected.learning.chat.length" class="tamara-disclosure">
            <summary>
              <IonIcon :icon="chevronForwardOutline" aria-hidden="true" />
              Transkrip simulasi fiktif
            </summary>
            <div class="tamara-disclosure-body">
              <p class="v3-instrument-note">
                {{ runtimeConfig.cloud ? 'Gemini' : 'Balasan yang telah disiapkan' }} · bukan skor penelitian.
              </p>
              <p>Skenario: {{ simulationScenarios[selected.learning.scenario ?? 0]?.title }}</p>
              <p>{{ simulationScenarios[selected.learning.scenario ?? 0]?.opening }}</p>
              <ol class="v3-answer-list">
                <li v-for="(message, i) in selected.learning.chat" :key="i">
                  <strong>{{ message.role === 'user' ? 'Peserta' : i === 5 ? 'Refleksi' : 'Tokoh fiktif' }}</strong>
                  <p class="v3-transcript-text">{{ message.text }}</p>
                </li>
              </ol>
            </div>
          </details>
          <details v-if="selected.learning.flipbook" class="tamara-disclosure">
            <summary>
              <IonIcon :icon="chevronForwardOutline" aria-hidden="true" />
              Progres buku
            </summary>
            <div class="tamara-disclosure-body">
              <p>
                Halaman {{ selected.learning.flipbook.progress.page }} / {{ selected.learning.flipbook.progress.total }} ·
                {{ selected.learning.flipbook.progress.missions.length }} misi selesai.
              </p>
              <p class="v3-muted">Catatan halaman dan konfirmasi pengguna, bukan bukti membaca yang terverifikasi.</p>
            </div>
          </details>
        </div>
      </IonContent>
      <footer class="tamara-participant-footer">
        <button type="button" class="tamara-dialog-action" :disabled="savingSchedule" @click="closing = true">
          Tutup
        </button>
        <button
          v-if="selected && !scheduleLocked"
          type="submit"
          form="participant-schedule"
          class="tamara-dialog-action"
          :aria-busy="savingSchedule"
          :disabled="savingSchedule"
        >
          {{ savingSchedule ? 'Menyimpan…' : selected.learning.schedule ? 'Perbarui' : 'Simpan' }}
        </button>
      </footer>
    </IonModal>
  </PageFrame>
</template>
<script setup lang="ts">
import { computed, nextTick, ref, watch, onBeforeUnmount } from 'vue';
import {
  IonIcon,
  IonModal,
  IonToast,
  IonContent,
  IonSelect,
  IonSelectOption,
  onIonViewWillEnter,
  onIonViewWillLeave,
  alertController,
} from '@ionic/vue';
import {
  bookOutline,
  calendarOutline,
  chevronBackOutline,
  chevronForwardOutline,
  eyeOutline,
  pencil,
  checkmarkDoneOutline,
  downloadOutline,
  ellipsisHorizontalCircleOutline,
  peopleOutline,
  refreshOutline,
  searchOutline,
  statsChartOutline,
} from 'ionicons/icons';
import AdminSkeleton from '@/components/v3/AdminSkeleton.vue';
import { reducedMotion } from '@/utils/participantMotion';
import PageFrame from '@/components/v3/PageFrame.vue';
import AssessmentResult from '@/components/v3/AssessmentResult.vue';
import { knowledgeOnlyVersion } from '@/services/assessments';
import { type PosttestSettings, posttestAvailable, learningContent, learningService, simulationScenarios, type Participant } from '@/services/learning';
import { runtimeConfig } from '@/config/runtime';
import { useAuthStore } from '@/stores/auth';
const props = defineProps<{ page: string }>();
const isSettings = computed(() => props.page === 'settings');
const isOverview = computed(() => props.page === 'overview');
const auth = useAuthStore();
const titles: Record<string, string> = {
  overview: 'Dashboard',
  results: 'Hasil',
  settings: 'Pengaturan',
};
const settings = ref<PosttestSettings | null>(null);
const immediatePosttest = computed(() => settings.value?.immediate ?? false);
const savingMode = ref(false);
const modeError = ref('');
const serverNow = ref(0);
const people = ref<Participant[]>([]);
const search = ref('');
const filter = ref('all');
const closing = ref(false);
const selected = ref<Participant | null>(null);
const schedule = ref('');
const scheduleError = ref('');
const scheduleErrorMessage = ref<HTMLElement | null>(null);
const scheduleNotice = ref('');
const notice = ref('');
const exporting = ref(false);
const loading = ref(false);
const loadError = ref('');
const savingSchedule = ref(false);
let active = false;
let context = 0;
let loadVersion = 0;
let dialog: HTMLIonAlertElement | undefined;
const scheduleLocked = computed(() => !selected.value || !canEditSchedule(selected.value));
const comparison = computed(() => {
  const pre = selected.value?.learning.submissions.pretest;
  const post = selected.value?.learning.submissions.posttest;
  if (!pre || !post) return null;
  const sameVersion = pre.instrumentVersion === post.instrumentVersion;
  const compatible = [knowledgeOnlyVersion, learningContent.assessment.version];
  if (!sameVersion && (!compatible.includes(pre.instrumentVersion) || !compatible.includes(post.instrumentVersion)))
    return null;
  return {
    knowledge: post.knowledgeScore - pre.knowledgeScore,
    attitude:
      sameVersion && post.attitudeScore != null && pre.attitudeScore != null
        ? post.attitudeScore - pre.attitudeScore
        : null,
  };
});
const changeLabel = (value: number): string =>
  value === 0 ? 'Tidak mengalami perubahan (0)' : `${value > 0 ? '+' : ''}${value}`;
const canSchedule = (p: Participant): boolean =>
  p.learning.pre !== null && Object.values(p.learning.media).every(Boolean) && p.learning.ai !== 'pending';
const hasPosttestStarted = (p: Participant): boolean =>
  (p.learning.posttestStarted || (p.learning.assessmentRevisions?.posttest ?? 0) > 0) && p.learning.post === null;
const canEditSchedule = (p: Participant): boolean =>
  !immediatePosttest.value && !p.learning.aiDecidedAt && canSchedule(p) && p.learning.post === null && !hasPosttestStarted(p);
const readyLabel = 'Posttest tersedia';
const status = (p: Participant): string =>
  p.learning.post !== null
    ? 'Selesai'
    : !canSchedule(p) ? 'Sedang belajar'
    : posttestAvailable(p.learning, serverNow.value) ? readyLabel
    : p.learning.schedule ? 'Sudah dijadwalkan' : 'Siap dijadwalkan';
const statusIcon = (p: Participant): string =>
  status(p) === 'Selesai'
    ? checkmarkDoneOutline
    : status(p) === readyLabel || status(p) === 'Sudah dijadwalkan'
      ? calendarOutline
      : ellipsisHorizontalCircleOutline;
function scheduleLabel(value: string): string {
  if (!Number.isFinite(Date.parse(value))) return 'Jadwal belum valid';
  return (
    new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(
      new Date(value),
    ) + ' WIB'
  );
}
const readyPeople = computed(() =>
  people.value.filter((p) => status(p) === readyLabel),
);
const filtered = computed(() =>
  people.value.filter(
    (p) =>
      `${p.name} ${p.email}`.toLowerCase().includes(search.value.toLowerCase()) &&
      (filter.value === 'all' ||
        (filter.value === 'ready' && readyPeople.value.some((r) => r.id === p.id)) ||
        (filter.value === 'learning' && !canSchedule(p)) ||
        (filter.value === 'manual' && status(p) === 'Siap dijadwalkan') ||
        (filter.value === 'scheduled' && status(p) === 'Sudah dijadwalkan') ||
        (filter.value === 'done' && p.learning.post !== null)),
  ),
);
const resultsTable = ref<HTMLElement | null>(null);
const currentPage = ref(1);
const pageSize = ref(10);
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)));
const pageOffset = computed(() => (currentPage.value - 1) * pageSize.value);
const visiblePeople = computed(() => filtered.value.slice(pageOffset.value, pageOffset.value + pageSize.value));
watch([search, filter], () => {
  currentPage.value = 1;
});
watch(pageSize, () => goToPage(1));
watch(pageCount, (count) => {
  currentPage.value = Math.min(currentPage.value, count);
});
async function goToPage(page: number): Promise<void> {
  currentPage.value = page;
  await nextTick();
  resultsTable.value?.focus({ preventScroll: true });
  resultsTable.value?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
}
function actionLabel(person: Participant): string {
  if (!canEditSchedule(person)) return 'Lihat detail';
  return person.learning.schedule ? 'Ubah jadwal' : 'Atur jadwal';
}
const stats = computed(() => {
  const total = people.value.length;
  const pretest = people.value.filter((person) => person.learning.pre !== null).length;
  const materials = people.value.filter((person) => Object.values(person.learning.media).every(Boolean)).length;
  const posttest = people.value.filter((person) => person.learning.post !== null).length;
  return [
    { label: 'Total peserta', value: total, description: 'Peserta tercatat', icon: peopleOutline, tone: 'purple' },
    {
      label: 'Pre-test selesai',
      value: pretest,
      description: 'Menyelesaikan pre-test',
      icon: checkmarkDoneOutline,
      tone: 'blue',
    },
    {
      label: 'Materi tuntas',
      value: materials,
      description: 'Menyelesaikan 2 materi',
      icon: bookOutline,
      tone: 'green',
    },
    {
      label: 'Post-test selesai',
      value: posttest,
      description: 'Menyelesaikan post-test',
      icon: calendarOutline,
      tone: 'amber',
    },
  ];
});
const stageProgress = computed(() => {
  const total = people.value.length;
  const stages = [
    { label: 'Pre-test', count: people.value.filter((person) => person.learning.pre !== null).length, tone: 'purple' },
    {
      label: 'Materi lengkap',
      count: people.value.filter((person) => Object.values(person.learning.media).every(Boolean)).length,
      tone: 'green',
    },
    {
      label: 'Keputusan simulasi',
      count: people.value.filter((person) => person.learning.ai !== 'pending').length,
      tone: 'blue',
    },
    { label: 'Post-test', count: people.value.filter((person) => person.learning.post !== null).length, tone: 'amber' },
  ];
  return stages.map((stage) => ({ ...stage, percent: total ? Math.round((stage.count / total) * 100) : 0 }));
});
const statusCounts = computed(() => [
  {
    label: 'Sedang belajar',
    value: people.value.filter((person) => status(person) === 'Sedang belajar').length,
    tone: 'blue',
  },
  {
    label: readyLabel,
    value: people.value.filter((person) => status(person) === readyLabel).length,
    tone: 'amber',
  },
  {
    label: 'Siap dijadwalkan',
    value: people.value.filter((person) => status(person) === 'Siap dijadwalkan').length,
    tone: 'amber',
  },
  {
    label: 'Sudah dijadwalkan',
    value: people.value.filter((person) => status(person) === 'Sudah dijadwalkan').length,
    tone: 'purple',
  },
  {
    label: 'Post-test selesai',
    value: people.value.filter((person) => status(person) === 'Selesai').length,
    tone: 'green',
  },
].filter((item) => item.label === 'Siap dijadwalkan' ? item.value > 0 :
  !immediatePosttest.value || item.label !== 'Sudah dijadwalkan'));
async function load(): Promise<void> {
  const version = ++loadVersion;
  const current = context;
  const uid = auth.user?.id;
  loading.value = true;
  loadError.value = '';
  try {
    if (isSettings.value) {
      const mode = await learningService.getPosttestMode();
      if (!active || version !== loadVersion || current !== context || auth.user?.id !== uid) return;
      settings.value = mode;
      modeError.value = '';
      return;
    }
    const result = await learningService.list();
    if (!active || version !== loadVersion || current !== context || auth.user?.id !== uid) return;
    if (result.posttestSettings.immediate && ['scheduled', 'manual'].includes(filter.value)) filter.value = 'all';
    settings.value = result.posttestSettings;
    serverNow.value = Date.parse(result.serverNow);
    modeError.value = '';
    people.value = result.people;
  } catch (cause) {
    if (current === context && version === loadVersion) {
      const message = cause instanceof Error ? cause.message : 'Data belum dapat dimuat.';
      loadError.value = settings.value ? message + ' Data terakhir masih ditampilkan.' : message;
    }
  } finally {
    if (current === context && version === loadVersion) loading.value = false;
  }
}
async function changeMode(): Promise<void> {
  if (!active || !isSettings.value || !settings.value || savingMode.value || loading.value) return;
  const current = context;
  const { immediate, revision } = settings.value;
  modeError.value = '';
  savingMode.value = true;
  try {
    const alert = await alertController.create({
      cssClass: 'tamara-confirm-dialog admin-confirm',
      animated: !reducedMotion(),
      header: immediate ? 'Aktifkan Mode Penelitian?' : 'Aktifkan Mode Demo?',
      message: immediate
        ? 'Semua peserta yang belum memulai posttest akan mengikuti masa tunggu 7 hari sejak keputusan simulasi. Posttest yang sudah dimulai tetap bisa dilanjutkan.'
        : 'Semua peserta yang telah menyelesaikan materi dan menentukan pilihan simulasi bisa langsung mengerjakan posttest. Mode ini aktif sampai admin mengubahnya kembali.',
      buttons: [{ text: 'Batal', role: 'cancel' }, { text: 'Aktifkan', role: 'confirm' }],
    });
    if (!active || current !== context) return;
    dialog = alert;
    const dismissal = alert.onDidDismiss();
    await alert.present();
    if ((await dismissal).role !== 'confirm' || !active || current !== context) return;
    const next = await learningService.setPosttestMode({ immediate: !immediate, revision });
    if (!active || current !== context) return;
    settings.value = next;
  } catch (cause) {
    if (active && current === context)
      modeError.value = cause instanceof Error ? cause.message : 'Mode belum tersimpan. Perbarui data.';
  } finally {
    if (current === context) {
      savingMode.value = false;
      dialog = undefined;
    }
  }
}
function openPerson(person: Participant): void {
  closing.value = false;
  selected.value = person;
  const scheduledAt = Date.parse(person.learning.schedule);
  schedule.value = Number.isFinite(scheduledAt) ? new Date(scheduledAt + 7 * 3600000).toISOString().slice(0, 16) : '';
  scheduleError.value = '';
  scheduleNotice.value = '';
}
async function saveSchedule(): Promise<void> {
  if (!selected.value || scheduleLocked.value || savingSchedule.value) return;
  const target = selected.value.id;
  const current = context;
  const uid = auth.user?.id;
  const previous = selected.value.learning.schedule;
  const value = schedule.value + ':00+07:00';
  scheduleError.value = '';
  scheduleNotice.value = '';
  savingSchedule.value = true;
  let alert: HTMLIonAlertElement | undefined;
  try {
    if (!Number.isFinite(Date.parse(value))) throw new Error('Tanggal dan waktu belum valid.');
    const label = new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: 'Asia/Jakarta',
    }).format(new Date(value));
    alert = await alertController.create({
      cssClass: 'tamara-confirm-dialog admin-confirm',
      animated: !reducedMotion(),
      header: previous ? 'Perbarui jadwal post-test?' : 'Terbitkan jadwal post-test?',
      message: `Post-test tersedia ${label} WIB.`,
      buttons: [
        { text: 'Periksa lagi', role: 'cancel' },
        { text: previous ? 'Perbarui jadwal' : 'Terbitkan', role: 'confirm' },
      ],
    });
    if (!active || current !== context || selected.value?.id !== target) return;
    dialog = alert;
    const dismissal = alert.onDidDismiss();
    await alert.present();
    if (!active || current !== context || selected.value?.id !== target) {
      await alert.dismiss();
      return;
    }
    if (
      (await dismissal).role !== 'confirm' ||
      !active ||
      current !== context ||
      selected.value?.id !== target ||
      auth.user?.id !== uid
    )
      return;
    const updated = await learningService.schedule(target, value, previous);
    if (!active || current !== context || selected.value?.id !== target || auth.user?.id !== uid) return;
    const index = people.value.findIndex((person) => person.id === target);
    if (index >= 0) people.value[index] = updated;
    closing.value = true;
    scheduleNotice.value = previous ? 'Jadwal post-test diperbarui.' : 'Jadwal post-test tersimpan.';
  } catch (cause) {
    if (current === context && selected.value?.id === target) {
      scheduleError.value =
        cause instanceof Error ? cause.message : 'Jadwal belum dapat disimpan. Muat ulang data sebelum mencoba lagi.';
      await nextTick();
      scheduleErrorMessage.value?.focus();
    }
  } finally {
    if (dialog === alert) dialog = undefined;
    if (current === context) savingSchedule.value = false;
  }
}
async function download(): Promise<void> {
  if (exporting.value) return;
  const current = context;
  const uid = auth.user?.id;
  exporting.value = true;
  try {
    const result = await learningService.list();
    if (!active || current !== context || uid !== auth.user?.id) return;
    if (result.posttestSettings.immediate && ['scheduled', 'manual'].includes(filter.value)) filter.value = 'all';
    settings.value = result.posttestSettings;
    serverNow.value = Date.parse(result.serverNow);
    modeError.value = '';
    people.value = result.people;
    const { createParticipantWorkbook } = await import('@/utils/participantWorkbook');
    const blob = await createParticipantWorkbook(people.value, status);
    if (!active || current !== context || uid !== auth.user?.id) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const exportDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    link.download = `rekap-peserta-tamara-${exportDate}.xlsx`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notice.value = 'Berkas XLSX rekap peserta telah disiapkan untuk diunduh.';
  } catch (cause) {
    if (current === context)
      notice.value = cause instanceof Error ? cause.message : 'Berkas belum dapat disiapkan. Silakan coba lagi.';
  } finally {
    if (current === context) exporting.value = false;
  }
}
function leave(): void {
  active = false;
  savingMode.value = false;
  settings.value = null;
  modeError.value = '';
  scheduleNotice.value = '';
  context++;
  loadVersion++;
  people.value = [];
  selected.value = null;
  loading.value = false;
  exporting.value = false;
  savingSchedule.value = false;
  if (dialog) void dialog.dismiss(undefined, 'cancel');
}
watch(
  () => selected.value?.id,
  () => {
    if (dialog) void dialog.dismiss(undefined, 'cancel');
  },
);
watch(() => auth.user?.id, leave);
watch(
  () => props.page,
  () => {
    if (dialog) void dialog.dismiss(undefined, 'cancel');
    context++;
    savingMode.value = false;
    settings.value = null;
    modeError.value = '';
    selected.value = null;
    if (active) void load();
  },
);
onIonViewWillLeave(leave);
onBeforeUnmount(leave);
onIonViewWillEnter(() => {
  active = true;
  void load();
});
</script>

<style scoped>
.mode-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px;
  background: var(--app-surface);
  border: var(--app-outline);
  border-radius: var(--app-radius-card);
  box-shadow: var(--app-shadow-soft);
}
.mode-card h2 { margin: 0; font-size: 18px; font-weight: 800; }
.mode-card p { margin: 4px 0 0; font-size: 15px; line-height: 1.5; }
.mode-switch {
  flex: none;
  display: grid;
  place-items: center;
  width: 56px;
  padding: 0;
  height: 48px;
  background: transparent;
  cursor: pointer;
  border-radius: var(--app-radius-control);
}
.mode-switch span {
  width: 52px;
  padding: 4px;
  border-radius: var(--app-radius-pill);
  background: var(--app-muted);
}
.mode-switch span::before {
  content: '';
  display: block;
  width: 22px;
  height: 22px;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
}
.mode-switch[aria-checked='true'] span { background: var(--app-brand); }
.mode-switch[aria-checked='true'] span::before { transform: translateX(22px); }
.mode-switch:focus-visible { outline: 3px solid var(--app-brand); }
.mode-switch:disabled { opacity: .6; cursor: wait; }
@media (prefers-reduced-motion: no-preference) {
  .mode-switch span { transition: background-color 200ms ease; }
  .mode-switch span::before { transition: transform 220ms ease; }
}
</style>
