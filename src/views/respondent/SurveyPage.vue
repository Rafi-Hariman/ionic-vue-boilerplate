<template>
  <IonPage class="survey-focus-page">
    <IonHeader class="ion-no-border">
      <IonToolbar>
        <div class="survey-focus-header">
          <div>
            <p class="survey-eyebrow">{{ survey?.type === 'posttest' ? 'Post-test' : 'Kuesioner' }}</p>
            <h1>{{ survey?.title ?? 'Isi kuesioner' }}</h1>
          </div>
          <button
            class="survey-close"
            type="button"
            aria-label="Tutup kuesioner"
            :disabled="confirming || sending"
            @click="router.replace('/app/surveys', participantTransition)"
          >
            <IonIcon :icon="closeOutline" aria-hidden="true" />
          </button>
        </div>
      </IonToolbar>
      <div v-if="survey && !loading && !error" class="survey-progress">
        <p aria-live="polite">{{ questionIndex + 1 }} dari {{ survey.questions.length }}</p>
        <progress :value="questionIndex + 1" :max="survey.questions.length" aria-label="Progres kuesioner" />
      </div>
    </IonHeader>
    <IonContent>
      <main class="session-page survey-question-page">
        <SkeletonList v-if="loading" />
        <ErrorState v-else-if="error" :message="error" @retry="load" />
        <section v-else-if="question" :key="question.id" class="section-stack">
          <p class="example-note">Pilih satu jawaban.</p>
          <h2 :id="headingId" ref="questionHeading" tabindex="-1">{{ question.text }}</h2>
          <fieldset
            ref="optionsGroup"
            class="survey-options"
            :aria-labelledby="headingId"
            :aria-describedby="validationError ? validationId : undefined"
            :disabled="busy"
          >
            <OptionCard
              v-for="option in question.options"
              :key="option.id"
              :name="headingId"
              :value="option.id"
              :label="option.label"
              :model-value="answers[question.id] ?? ''"
              :disabled="busy"
              required
              @update:model-value="selectAnswer"
            />
          </fieldset>
          <p v-if="validationError" :id="validationId" class="save-error" role="alert">{{ validationError }}</p>
          <div v-if="saveError" class="survey-save-error" role="alert">
            <p>{{ saveError }}</p>
            <button type="button" :disabled="busy" @click="persist()">Coba simpan lagi</button>
          </div>
          <p v-if="submitError" class="save-error" role="alert">{{ submitError }}</p>
        </section>
      </main>
    </IonContent>
    <IonFooter v-if="question && !loading && !error" class="ion-no-border survey-footer">
      <div class="survey-footer-inner">
        <p class="draft-status" role="status">
          {{
            saving
              ? 'Menyimpan draft…'
              : dirty
                ? 'Draft belum tersimpan'
                : hasDraft
                  ? 'Draft tersimpan'
                  : 'Jawaban disimpan otomatis saat dipilih'
          }}
        </p>
        <div class="survey-footer-actions">
          <button type="button" class="survey-previous" :disabled="busy || questionIndex === 0" @click="move(-1)">
            Sebelumnya
          </button>
          <PrimaryButton :disabled="busy" :loading="sending" @click="advance">{{
            sending ? 'Mengirim…' : isLast ? 'Kirim jawaban' : 'Lanjut'
          }}</PrimaryButton>
        </div>
      </div>
    </IonFooter>
  </IonPage>
</template>
<script setup lang="ts">
import {
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonPage,
  IonToolbar,
  alertController,
  onIonViewWillEnter,
  onIonViewDidLeave,
  useIonRouter,
} from '@ionic/vue';
import { closeOutline } from 'ionicons/icons';
import { computed, nextTick, onBeforeUnmount, ref, useId } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRoute } from 'vue-router';
import OptionCard from '@/components/app/OptionCard.vue';
import SkeletonList from '@/components/app/SkeletonList.vue';
import ErrorState from '@/components/app/ErrorState.vue';
import PrimaryButton from '@/components/auth/PrimaryButton.vue';
import { surveysService } from '@/services/surveys';
import { useAuthStore } from '@/stores/auth';
import { useSurveysStore } from '@/stores/surveys';
import type { Survey } from '@/types';
import { focusInView, participantDialog, participantTransition } from '@/utils/participantMotion';

const auth = useAuthStore();
const surveys = useSurveysStore();
const route = useRoute();
const router = useIonRouter();
// Each Ionic-cached page owns its survey ID, answers, and save operation.
const surveyId = String(route.params.id);
const donePath = `/survey/${encodeURIComponent(surveyId)}/done`;
const headingId = `question-${useId()}`;
const validationId = `${headingId}-error`;
const survey = ref<Survey | null>(null);
const answers = ref<Record<string, string>>({});
const questionIndex = ref(0);
const question = computed(() => survey.value?.questions[questionIndex.value]);
const questionHeading = ref<HTMLHeadingElement | null>(null);
const optionsGroup = ref<HTMLFieldSetElement | null>(null);
const loading = ref(true);
const error = ref('');
const saveError = ref('');
const submitError = ref('');
const validationError = ref('');
const saving = ref(false);
const confirming = ref(false);
const sending = ref(false);
const dirty = ref(false);
const hasDraft = ref(false);
const busy = computed(() => saving.value || confirming.value || sending.value);
const isLast = computed(() => questionIndex.value === (survey.value?.questions.length ?? 0) - 1);
let active = false;
let finished = false;
let generation = 0;
let pendingSave: Promise<boolean> | null = null;
let leaving: Promise<boolean> | null = null;

async function load(): Promise<void> {
  const userId = auth.user?.id;
  if (!userId || busy.value) return;
  const request = ++generation;
  loading.value = true;
  error.value = '';
  saveError.value = '';
  submitError.value = '';
  validationError.value = '';
  survey.value = null;
  answers.value = {};
  questionIndex.value = 0;
  dirty.value = false;
  hasDraft.value = false;
  finished = false;
  try {
    const [item, submissions] = await Promise.all([
      surveysService.get(userId, surveyId),
      surveysService.submissions(userId),
    ]);
    if (request !== generation || auth.user?.id !== userId) return;
    if (submissions.some((submission) => submission.surveyId === surveyId)) {
      finished = true;
      router.replace(donePath, participantTransition);
      return;
    }
    const draft = await surveysService.loadDraft(userId, surveyId);
    if (request !== generation || auth.user?.id !== userId) return;
    survey.value = item;
    if (draft) {
      answers.value = draft.answers;
      questionIndex.value = draft.questionIndex;
      hasDraft.value = true;
    }
  } catch (cause) {
    if (request === generation) error.value = cause instanceof Error ? cause.message : 'Kuesioner belum dapat dimuat.';
  } finally {
    if (request === generation) loading.value = false;
  }
}

function persist(index = questionIndex.value): Promise<boolean> {
  if (pendingSave) return pendingSave;
  const userId = auth.user?.id;
  if (!userId || !survey.value || finished) return Promise.resolve(false);
  saving.value = true;
  saveError.value = '';
  dirty.value = true;
  const draft = { answers: { ...answers.value }, questionIndex: index };
  pendingSave = (async (): Promise<boolean> => {
    try {
      await surveysService.saveDraft(userId, surveyId, draft);
      dirty.value = false;
      hasDraft.value = true;
      return true;
    } catch (cause) {
      saveError.value = cause instanceof Error ? cause.message : 'Draft belum dapat disimpan. Coba lagi.';
      return false;
    } finally {
      saving.value = false;
      pendingSave = null;
    }
  })();
  return pendingSave;
}

async function selectAnswer(value: string): Promise<void> {
  if (busy.value || !question.value || !question.value.options.some((option) => option.id === value)) return;
  answers.value = { ...answers.value, [question.value.id]: value };
  validationError.value = '';
  submitError.value = '';
  await persist();
}
async function showQuestion(index: number): Promise<void> {
  if (!(await persist(index))) return;
  questionIndex.value = index;
  validationError.value = '';
  submitError.value = '';
  await nextTick();
  if (active) focusInView(questionHeading.value);
}
async function move(direction: number): Promise<void> {
  if (busy.value || !survey.value) return;
  const index = questionIndex.value + direction;
  if (index < 0 || index >= survey.value.questions.length) return;
  await showQuestion(index);
}
async function advance(): Promise<void> {
  if (busy.value || !survey.value || !question.value) return;
  if (!answers.value[question.value.id]) {
    validationError.value = 'Pilih satu jawaban sebelum melanjutkan.';
    focusInView(optionsGroup.value?.querySelector<HTMLInputElement>('input'));
    return;
  }
  if (!isLast.value) {
    await move(1);
    return;
  }
  const missing = survey.value.questions.findIndex((item) => !answers.value[item.id]);
  if (missing >= 0) {
    await showQuestion(missing);
    validationError.value = 'Lengkapi jawaban ini sebelum mengirim.';
    return;
  }
  if (!(await persist())) return;
  confirming.value = true;
  submitError.value = '';
  try {
    const alert = await alertController.create({
      ...participantDialog(),
      header: 'Kirim jawaban?',
      message: 'Pastikan semua jawaban sudah sesuai. Jawaban yang dikirim tidak dapat diubah.',
      buttons: [
        { text: 'Periksa lagi', role: 'cancel' },
        { text: 'Kirim', role: 'confirm' },
      ],
    });
    await alert.present();
    if ((await alert.onDidDismiss()).role !== 'confirm') return;
    const userId = auth.user?.id;
    if (!userId) return;
    sending.value = true;
    await surveys.submit(userId, surveyId, { ...answers.value });
    finished = true;
    dirty.value = false;
    router.replace(donePath, participantTransition);
  } catch (cause) {
    submitError.value = cause instanceof Error ? cause.message : 'Jawaban belum dapat dikirim. Coba lagi.';
  } finally {
    confirming.value = false;
    sending.value = false;
  }
}

async function checkLeave(): Promise<boolean> {
  if (!active || finished) return true;
  if (confirming.value || sending.value) return false;
  if (pendingSave) await pendingSave;
  if (!dirty.value) return true;
  const alert = await alertController.create({
    ...participantDialog(),
    header: 'Draft belum tersimpan',
    message: 'Tetap di sini untuk mencoba menyimpan lagi, atau keluar tanpa menyimpan perubahan terakhir.',
    buttons: [
      { text: 'Tetap di sini', role: 'cancel' },
      { text: 'Keluar', role: 'confirm' },
    ],
  });
  await alert.present();
  return (await alert.onDidDismiss()).role === 'confirm';
}
function canLeave(): Promise<boolean> {
  if (leaving) return leaving;
  leaving = checkLeave().finally(() => {
    leaving = null;
  });
  return leaving;
}
function beforeUnload(event: BeforeUnloadEvent): void {
  if (active && !finished && (dirty.value || saving.value || sending.value)) {
    event.preventDefault();
    event.returnValue = '';
  }
}
onBeforeRouteLeave(canLeave);
onBeforeRouteUpdate(canLeave);
onIonViewWillEnter(() => {
  active = true;
  window.addEventListener('beforeunload', beforeUnload);
  void load();
});
onIonViewDidLeave(() => {
  active = false;
  ++generation;
  window.removeEventListener('beforeunload', beforeUnload);
});
onBeforeUnmount(() => {
  active = false;
  ++generation;
  window.removeEventListener('beforeunload', beforeUnload);
});
</script>
<style scoped>
ion-toolbar {
  --background: var(--app-bg);
  --padding-top: 16px;
  --padding-bottom: 8px;
}
.survey-focus-header,
.survey-progress,
.survey-footer-inner {
  width: 100%;
  max-width: 720px;
  margin-inline: auto;
  padding-inline: var(--app-gutter);
}
.survey-focus-header {
  display: flex;
  align-items: center;
  gap: 16px;
}
.survey-focus-header > div {
  flex: 1;
  min-width: 0;
}
.survey-eyebrow {
  margin: 0 0 4px;
  color: var(--app-brand-strong);
  font-size: 14px;
}
h1 {
  margin: 0;
  font-size: 18px;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.survey-close {
  display: grid;
  place-items: center;
  flex: 0 0 44px;
  height: 44px;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  color: var(--app-text);
  cursor: pointer;
}
.survey-close ion-icon {
  font-size: 24px;
}
.survey-progress {
  padding-block: 12px 8px;
}
.survey-progress p {
  margin: 0 0 8px;
  font-size: 14px;
  color: var(--app-muted);
}
progress {
  display: block;
  appearance: none;
  width: 100%;
  height: 6px;
  overflow: hidden;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: var(--app-divider);
  color: var(--app-brand);
}
progress::-webkit-progress-bar {
  background: var(--app-divider);
}
progress::-webkit-progress-value {
  background: var(--app-brand);
}
progress::-moz-progress-bar {
  background: var(--app-brand);
}
.survey-question-page {
  gap: 24px;
  padding-top: 24px;
}
h2 {
  margin: 0;
  font-size: 24px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.survey-options {
  display: grid;
  gap: 12px;
  min-width: 0;
  margin: 8px 0 0;
  padding: 0;
  border: 0;
}
.survey-footer {
  background: var(--app-bg);
}
.survey-footer-inner {
  padding-block: 12px max(20px, env(safe-area-inset-bottom));
}
.survey-footer-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.survey-previous {
  min-height: 56px;
  padding: 12px;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  color: var(--app-brand-strong);
  cursor: pointer;
}
button:disabled {
  opacity: 0.55;
  cursor: default;
}
.draft-status {
  margin: 0 0 12px;
  color: var(--app-muted);
  font-size: 14px;
  text-align: center;
}
.survey-save-error {
  color: var(--app-danger);
}
.survey-save-error p {
  margin: 0;
}
.survey-save-error button {
  min-height: 44px;
  margin-top: 8px;
  padding: 8px 16px;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  color: var(--app-danger);
  cursor: pointer;
}
@media (min-width: 768px) {
  .survey-question-page {
    padding-block: 40px;
  }
  h2 {
    font-size: 28px;
  }
}
</style>
