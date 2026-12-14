<template>
  <PageFrame
    :class="{
      'v3-pretest': !post,
      'pretest-landing': landing,
      'posttest-landing': postLanding,
      'pretest-quiz': !landing && !postLanding,
    }"
    :width="started && score === null ? 'wide' : 'default'"
    :title="post ? 'Posttest' : 'Pretest'"
    :description="post ? 'Lihat kembali pemahaman setelah belajar.' : 'Kenali titik awal perjalanan belajar Anda.'"
  >
    <p v-if="previewMode" role="status">Jawaban sementara tidak disimpan ke progres peserta.</p>
    <p v-if="learning.loading" role="status">Memuat evaluasi…</p>
    <section v-if="learning.error" class="v3-card">
      <p class="v3-error" role="alert">{{ learning.error }}</p>
      <button class="v3-button" @click="learning.load">Coba lagi</button>
    </section>
    <p v-if="submitError" :class="!landing ? 'pq-err' : 'v3-error'" role="alert">{{ submitError }}</p>
    <template v-if="d && !learning.error && !learning.loading">
      <section v-if="score !== null" class="pq-card">
        <div class="pq-done pq-fade" role="status">
          <div class="pq-ok">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
          </div>
          <h2 ref="questionTitle" tabindex="-1">{{ post ? 'Posttest selesai' : 'Pretest selesai' }}</h2>
          <p>
            {{
              post
                ? 'Terima kasih. Lihat ringkasan perjalanan Anda di halaman Hasil.'
                : 'Terima kasih. Seluruh jawaban Anda sudah terkirim. Anda bisa melanjutkan ke materi belajar.'
            }}
          </p>
          <RouterLink
            :to="post ? (previewMode ? '/app/results?preview=1' : '/app/results') : '/app/materials'"
            class="pq-btn pq-pri"
            >{{ post ? 'Lihat hasil' : 'Mulai belajar' }}</RouterLink
          >
        </div>
      </section>
      <section v-else-if="post && !previewMode && !learning.postAvailable" class="v3-card v3-empty">
        <div class="v3-icon-tile lavender"><IonIcon :icon="calendarOutline" /></div>
        <h2>
          {{
            !learning.ready
              ? 'Selesaikan langkah sebelumnya'
              : !d.schedule
                ? 'Jadwal belum ditentukan'
                : 'Waktu belajar, waktu bertumbuh.'
          }}
        </h2>
        <p>
          {{
            !learning.ready
              ? 'Selesaikan kedua materi wajib dan tentukan pilihan Simulasi AI terlebih dahulu.'
              : !d.schedule
                ? 'Peneliti akan menentukan waktu pembukaan posttest Anda. Materi tetap dapat dipelajari kembali.'
                : 'Posttest akan tersedia pada jadwal berikut.'
          }}
        </p>
        <button class="v3-button" :disabled="learning.loading" @click="learning.load">Perbarui status</button>
        <div v-if="learning.ready && d.schedule && Number.isFinite(Date.parse(d.schedule))" class="post-countdown">
          <p class="post-countdown-label">Waktu menuju jadwal posttest</p>
          <div class="post-countdown-units" role="timer" aria-live="off" :aria-label="countdownLabel">
            <div v-for="unit in countdownUnits" :key="unit.label" class="post-countdown-unit">
              <strong>{{ unit.value }}</strong>
              <span>{{ unit.label }}</span>
            </div>
          </div>
        </div>
        <strong v-if="learning.ready && d.schedule" class="post-schedule-date">{{ formatDate(d.schedule) }}</strong><RouterLink
          :to="learning.ready ? '/app/materials' : '/app/stages'"
          class="v3-button primary"
          >{{ learning.ready ? 'Pelajari materi kembali' : 'Lihat tahapan' }}</RouterLink
        >
      </section>
      <div v-else-if="!started && !post" class="pt-main pt-enter">
        <section class="pt-card" aria-labelledby="pretest-intro-title">
          <span class="pt-tag">Satu langkah untuk mengenali diri</span>
          <h2 id="pretest-intro-title">Mulai dari yang Anda pahami.</h2>
          <p class="pt-lead">
            Jawab soal pengetahuan, lalu pilih tingkat persetujuan Anda untuk setiap pernyataan sikap.
          </p>
          <ul class="pt-tiles">
            <li>
              <b>{{ instrument.knowledgeCount }} soal pengetahuan</b><span>Pilihan ganda · skor 0–100</span>
            </li>
            <li>
              <b>{{ instrument.attitudeCount }} pernyataan sikap</b><span>Skala persetujuan · skor 10–40</span>
            </li>
            <li><b>Sesuai ritme Anda</b><span>Bisa kembali ke soal sebelumnya sebelum mengirim</span></li>
          </ul>
          <div class="pt-cta">
            <p class="pt-note">Nilai pretest dan posttest tersedia setelah posttest selesai.</p>
            <button
              class="pt-go"
              :class="{ wait: submitting }"
              type="button"
              :disabled="learning.busy || submitting"
              @click="begin"
            >
              <span class="pt-sp" aria-hidden="true"></span
              ><span>{{
                submitting ? 'Menyiapkan soal…' : Object.keys(answers).length ? 'Lanjutkan pengisian' : 'Mulai pretest'
              }}</span>
              <svg class="pt-i pt-arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
            </button>
          </div>
        </section>
      </div>
      <section v-else-if="!started" class="post-card" aria-labelledby="posttest-intro-title">
        <span class="post-tag">Satu langkah untuk mengenali diri</span>
        <h2 id="posttest-intro-title">Siap melihat perkembangan Anda?</h2>
        <p>Jawab sesuai pemahaman Anda. Anda dapat kembali ke soal sebelumnya sebelum mengirim jawaban.</p>
        <div class="post-tile">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="6" y="4" width="12" height="17" rx="2" />
            <path d="M9 4V3h6v1M9 11h6M9 15h6" /></svg
          >{{ instrument.knowledgeCount }} soal pengetahuan dan {{ instrument.attitudeCount }} pernyataan sikap
        </div>
        <p>Pengetahuan dinilai pada skala 0–100 dan sikap pada skala 10–40.</p>
        <p class="post-disclosure">Nilai pretest dan posttest tersedia setelah posttest selesai.</p>
        <div class="post-act">
          <button type="button" class="post-button" :disabled="learning.busy || submitting" @click="begin">
            <span>{{
              submitting ? 'Menyiapkan soal…' : Object.keys(answers).length ? 'Lanjutkan pengisian' : 'Mulai posttest'
            }}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </div>
      </section>
      <div v-else class="pq-layout">
        <nav class="pq-nav" aria-label="Navigasi soal">
          <button type="button" class="pq-toggle" :aria-expanded="expanded" @click="expanded = !expanded">
            Nomor soal <span>{{ expanded ? 'Tutup' : 'Buka' }} {{ expanded ? '−' : '+' }}</span>
          </button>
          <div class="pq-panel" :class="{ expanded }" :inert="!expanded && compact">
            <div>
              <div v-for="group in groups" :key="group.title" class="pq-group">
                <strong>{{ group.title }}</strong>
                <div class="pq-numbers">
                  <button
                    v-for="n in group.count"
                    :key="n"
                    type="button"
                    :class="{ filled: answers[group.start + n - 1] !== undefined }"
                    :aria-current="index === group.start + n - 1 ? 'step' : undefined"
                    :aria-label="
                      'Soal ' +
                      (group.start + n) +
                      (answers[group.start + n - 1] !== undefined ? ', sudah dijawab' : ', belum dijawab')
                    "
                    :disabled="submitting || learning.busy"
                    @click="moveTo(group.start + n - 1)"
                  >
                    {{ group.start + n }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </nav>
        <section class="pq-card" :aria-label="post ? 'Soal Posttest' : 'Soal Pretest'">
          <div class="pq-meta">
            <span class="pq-k"
              >{{ current?.section === 'attitude' ? 'Sikap' : 'Pengetahuan' }} · {{ index + 1 }}/{{
                questions.length
              }}</span
            >
            <span class="pq-pill" aria-live="polite"
              ><span :key="answered">{{ answered }} terjawab</span></span
            >
          </div>
          <div
            class="pq-prog"
            role="progressbar"
            :aria-valuemin="0"
            :aria-valuemax="questions.length"
            :aria-valuenow="answered"
            aria-label="Kemajuan soal"
          >
            <i
              :style="{
                '--p': (answered / questions.length) * 100,
                width: (answered / questions.length) * 100 + '%',
              }"
            ></i>
          </div>
          <div :key="current?.id" class="pq-fade" :class="{ 'pq-reverse': goingBack }">
            <fieldset>
              <legend ref="questionTitle" tabindex="-1">
                <span class="pq-q">{{ current?.title }}</span>
              </legend>
              <div class="pq-opts">
                <label
                  v-for="(option, i) in current?.options"
                  :key="option"
                  class="pq-opt"
                  :class="{ 'is-disabled': submitting || learning.busy }"
                >
                  <input
                    :checked="answers[index] === i"
                    type="radio"
                    :name="'question-' + index"
                    :value="i"
                    :disabled="submitting || learning.busy"
                    @change="answer(i)"
                  />
                  <span class="pq-dot" aria-hidden="true"></span>
                  <span class="pq-ltr">{{
                    current?.section === 'attitude' ? ['SS', 'S', 'TS', 'STS'][i] : String.fromCharCode(65 + i)
                  }}</span>
                  <span>{{ option }}</span>
                </label>
              </div>
            </fieldset>
          </div>
          <p class="pq-save" role="status">
            <span :aria-hidden="!previewMode && learning.busy">{{
              previewMode
                ? 'Jawaban hanya tersedia selama sesi ini, tanpa penyimpanan.'
                : runtimeConfig.cloud
                  ? 'Pilihan dicatat setelah server mengonfirmasi. Draf dapat dilanjutkan pada kunjungan berikutnya.'
                  : 'Draf disimpan di browser perangkat ini.'
            }}</span>
            <span v-if="!previewMode && learning.busy">Menyimpan jawaban…</span>
          </p>
          <div class="pq-acts">
            <button
              class="pq-btn pq-sec2"
              type="button"
              :disabled="index === 0 || submitting || learning.busy"
              @click="moveTo(index - 1)"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>Sebelumnya
            </button>
            <button
              v-if="answered < questions.length"
              class="pq-btn pq-pri"
              type="button"
              :disabled="submitting || learning.busy"
              @click="moveTo(index === questions.length - 1 ? firstEmpty : index + 1)"
            >
              {{ index === questions.length - 1 ? 'Soal kosong' : 'Berikutnya'
              }}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
            <button
              v-else
              class="pq-btn pq-pri"
              type="button"
              :disabled="answered !== questions.length || submitting || learning.busy"
              @click="confirmSubmit"
            >
              <span v-if="submitting" class="pq-spin" aria-hidden="true"></span
              >{{ submitting ? 'Memproses…' : 'Kirim jawaban' }}
              <svg v-if="!submitting" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
            </button>
          </div>
        </section>
      </div>
    </template>
  </PageFrame>
</template>
<script setup lang="ts">
import { computed, ref, nextTick, watch, onMounted, onUnmounted } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { IonIcon, onIonViewWillEnter, onIonViewWillLeave, alertController, useIonRouter } from '@ionic/vue';
import { calendarOutline } from 'ionicons/icons';
import PageFrame from '@/components/v3/PageFrame.vue';
import { useLearningStore } from '@/stores/learning';
import { useAuthStore } from '@/stores/auth';
import { runtimeConfig } from '@/config/runtime';
import { answeredCount, type AssessmentType } from '@/services/assessments';
import { useAssessmentPreviewStore } from '@/stores/assessment-preview';
import { focusInView, participantDialog, participantTransition } from '@/utils/participantMotion';
const props = defineProps<{ type: AssessmentType }>();
const learning = useLearningStore();
const auth = useAuthStore();
const route = useRoute();
const router = useIonRouter();
const allowPreview = import.meta.env.DEV && !runtimeConfig.cloud;
const preview = useAssessmentPreviewStore();
const d = computed(() => learning.data);
const post = computed(() => props.type === 'posttest');
const previewMode = computed(
  () => allowPreview && post.value && route.path === '/app/posttest' && route.query.preview === '1',
);
const instrument = learning.content.assessment;
const questions = instrument.questions;
const answers = computed(() => (previewMode.value ? preview.answers : (d.value?.drafts[props.type] ?? {})));
const groups = [
  { title: 'Pengetahuan', start: 0, count: instrument.knowledgeCount },
  { title: 'Sikap', start: instrument.knowledgeCount, count: instrument.attitudeCount },
];
const expanded = ref(false);
const screenQuery = window.matchMedia?.('(max-width: 899px)');
const compact = ref(screenQuery?.matches ?? false);
function updateSize() {
  compact.value = !!screenQuery?.matches;
}
onMounted(() => screenQuery?.addEventListener?.('change', updateSize));
onUnmounted(() => screenQuery?.removeEventListener?.('change', updateSize));
const firstEmpty = computed(() => questions.findIndex((_, i) => answers.value[i] === undefined));
const answered = computed(() => answeredCount(answers.value));
const score = computed(() =>
  previewMode.value
    ? (preview.submission?.knowledgeScore ?? null)
    : ((post.value ? d.value?.post : d.value?.pre) ?? null),
);
const current = computed(() => questions[index.value]);
const countdownUnits = computed(() => {
  const scheduleTime = d.value?.schedule ? Date.parse(d.value.schedule) : Number.NaN;
  const secondsLeft = Number.isFinite(scheduleTime) ? Math.max(0, Math.floor((scheduleTime - learning.now) / 1000)) : 0;
  return [
    { label: 'Hari', value: String(Math.floor(secondsLeft / 86400)).padStart(2, '0') },
    { label: 'Jam', value: String(Math.floor((secondsLeft % 86400) / 3600)).padStart(2, '0') },
    { label: 'Menit', value: String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0') },
    { label: 'Detik', value: String(secondsLeft % 60).padStart(2, '0') },
  ];
});
const countdownLabel = computed(
  () =>
    `Waktu menuju jadwal posttest: ${countdownUnits.value.map(({ value, label }) => `${value} ${label.toLowerCase()}`).join(', ')}`,
);
const started = ref(false);
const landing = computed(() => !post.value && !started.value && score.value === null);
const postLanding = computed(() => post.value && !started.value && score.value === null);
const index = ref(0);
const goingBack = ref(false);
const questionTitle = ref<HTMLElement>();
const submitting = ref(false);
const submitError = ref('');
let active = false;
let contextVersion = 0;
let dialog: HTMLIonAlertElement | undefined;
async function focusQuestion(): Promise<void> {
  await nextTick();
  if (active) focusInView(questionTitle.value);
}
function moveTo(value: number): void {
  if (submitting.value || learning.busy || value < 0 || value >= questions.length) return;
  expanded.value = false;
  goingBack.value = value < index.value;
  index.value = value;
  void focusQuestion();
}
async function begin(): Promise<void> {
  if (!active || learning.busy || submitting.value) return;
  const context = contextVersion;
  submitError.value = '';
  submitting.value = true;
  try {
    if (!previewMode.value) await learning.startAssessment(props.type);
    if (!active || context !== contextVersion) return;
    const firstUnanswered = firstEmpty.value;
    goingBack.value = false;
    index.value = firstUnanswered < 0 ? 0 : firstUnanswered;
    started.value = true;
    await focusQuestion();
  } catch (cause) {
    if (active && context === contextVersion) {
      submitError.value = cause instanceof Error ? cause.message : 'Evaluasi belum dapat dibuka. Perbarui status.';
      if (post.value && !previewMode.value) await learning.load();
    }
  } finally {
    if (context === contextVersion) submitting.value = false;
  }
}
async function answer(value: number): Promise<void> {
  if (!active || submitting.value || learning.busy || score.value !== null) return;
  const context = contextVersion;
  submitError.value = '';
  try {
    if (previewMode.value) preview.answer(index.value, value);
    else await learning.saveAnswer(props.type, index.value, value);
  } catch (cause) {
    if (active && context === contextVersion)
      submitError.value = cause instanceof Error ? cause.message : 'Jawaban belum dapat dicatat. Silakan coba lagi.';
  }
}
function formatDate(value: string): string {
  if (!Number.isFinite(Date.parse(value))) return 'Jadwal belum valid. Hubungi peneliti.';
  return (
    new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(
      new Date(value),
    ) + ' WIB'
  );
}
async function confirmSubmit(): Promise<void> {
  if (
    !active ||
    submitting.value ||
    learning.busy ||
    score.value !== null ||
    answered.value !== questions.length ||
    (post.value && !previewMode.value && !learning.postAvailable)
  )
    return;
  const userId = auth.user?.id;
  const type = props.type;
  const version = contextVersion;
  submitting.value = true;
  submitError.value = '';
  let alert: HTMLIonAlertElement | undefined;
  try {
    alert = await alertController.create({
      ...participantDialog(),
      header: 'Kirim semua jawaban?',
      message: previewMode.value
        ? 'Jawaban dan hasil hanya tersedia selama sesi ini. Progres peserta tidak berubah.'
        : questions.length + ' jawaban Anda akan dicatat. Setelah dikirim, jawaban tidak dapat diubah.',
      buttons: [
        { text: 'Periksa lagi', role: 'cancel' },
        { text: 'Kirim jawaban', role: 'confirm' },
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
    const result = await dismissal;
    if (
      result.role !== 'confirm' ||
      !active ||
      version !== contextVersion ||
      !userId ||
      userId !== auth.user?.id ||
      type !== props.type
    )
      return;
    if (previewMode.value) preview.submit();
    else {
      await learning.submitAssessment(type);
      if (type === 'posttest' && active && version === contextVersion && userId === auth.user?.id && d.value?.post != null) {
        router.replace('/app/results', participantTransition);
        return;
      }
    }
    await focusQuestion();
  } catch (cause) {
    if (active && version === contextVersion)
      submitError.value = cause instanceof Error ? cause.message : 'Jawaban belum dapat dikirim. Silakan coba lagi.';
  } finally {
    if (dialog === alert) dialog = undefined;
    if (version === contextVersion) submitting.value = false;
  }
}
let clock: ReturnType<typeof setInterval> | undefined;
function closeContext(): void {
  active = false;
  contextVersion++;
  submitting.value = false;
  clearInterval(clock);
  if (dialog) void dialog.dismiss(undefined, 'cancel');
}
watch([() => auth.user?.id, () => props.type, previewMode], () => {
  contextVersion++;
  submitting.value = false;
  if (dialog) void dialog.dismiss(undefined, 'cancel');
  expanded.value = false;
  started.value = false;
  index.value = 0;
  submitError.value = '';
  learning.load();
});
onIonViewWillLeave(closeContext);
onUnmounted(closeContext);
function enterContext(): void {
  if (active || route.path !== '/app/' + props.type) return;
  active = true;
  clock = setInterval(learning.refreshClock, 1000);
  learning.load();
  index.value = 0;
  expanded.value = false;
  started.value = false;
  submitError.value = '';
}
onMounted(enterContext);
onIonViewWillEnter(enterContext);
</script>

<style scoped>
.pq-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 14px;
  width: 100%;
}
.pq-nav {
  padding: 0 12px;
  color: var(--app-home-navy);
  background: var(--app-surface);
  border: 2px solid var(--app-home-navy);
  border-radius: var(--app-home-radius-preview);
  box-shadow: var(--app-quiz-shadow-selected);
}
.pq-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 44px;
  color: inherit;
  font: inherit;
  font-weight: 800;
  background: transparent;
}
.pq-toggle span {
  color: var(--app-quiz-purple);
}
.pq-panel {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
}
.pq-panel > div {
  overflow: hidden;
}
.pq-panel.expanded {
  grid-template-rows: 1fr;
  opacity: 1;
}
.pq-group {
  padding: 6px 0 12px;
  font-size: 15px;
}
.pq-numbers {
  display: grid;
  grid-template-columns: repeat(5, minmax(44px, 1fr));
  gap: 5px;
  padding: 4px;
  margin-top: 4px;
}
.pq-numbers button {
  position: relative;
  min-height: 44px;
  border-radius: var(--app-home-radius-logo);
  font: inherit;
  font-weight: 800;
  color: inherit;
  background: var(--app-surface);
  border: 1px solid var(--app-quiz-line);
}
.pq-numbers .filled {
  background: var(--app-quiz-lavender);
}
.pq-numbers .filled::after {
  content: '✓';
  position: absolute;
  top: 1px;
  right: 3px;
  font-size: 11px;
}
.pq-numbers [aria-current] {
  background: var(--app-quiz-purple);
  color: var(--app-surface);
}
.pq-nav button:focus-visible {
  outline: 3px solid var(--app-home-navy);
  outline-offset: 1px;
}
.pq-nav button:enabled {
  cursor: pointer;
}
.pq-nav button:disabled {
  cursor: wait;
}
.pq-layout .pq-card,
.pq-layout fieldset {
  min-width: 0;
}
.pq-layout fieldset,
.pq-layout legend {
  margin: 0;
  border: 0;
  padding: 0;
  width: 100%;
}
.pq-reverse {
  --entry-distance: -6px;
}
@media (hover: hover) {
  .pq-numbers button:enabled:hover {
    border-color: var(--app-home-navy);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .pq-panel {
    transition:
      grid-template-rows 260ms ease,
      opacity 180ms ease;
  }
  .pq-numbers button {
    transition:
      transform 160ms ease,
      background-color 180ms ease,
      color 180ms ease;
  }
  .pq-numbers button:active {
    transform: scale(0.94);
  }
}
@media (min-width: 900px) {
  .pq-layout {
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 22px;
  }
  .pq-nav {
    padding-top: 10px;
  }
  .pq-toggle {
    display: none;
  }
  .pq-panel {
    grid-template-rows: 1fr;
    opacity: 1;
  }
}
</style>
