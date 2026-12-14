import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';

import {
  allMediaDone,
  readyForSchedule,
  posttestAvailable,
  type LearningAction,
  type LearningEnvelope,
} from '../../shared/learning';

import { useAuthStore } from './auth';

import { assessmentInstrument, type AssessmentType } from '@/services/assessments';
import type { FlipbookProgress } from '@/services/flipbook';
import { learningContent, learningService, type LearningState, type MediaKind } from '@/services/learning';

export const useLearningStore = defineStore('learning', () => {
  const auth = useAuthStore();
  const data = ref<LearningState | null>(null);
  const error = ref('');
  const loading = ref(false);
  const busy = ref(false);
  const aiAvailable = ref(false);
  const now = ref(Date.now());
  const loadedFor = ref<string | null>(null);
  let offset = 0;
  let generation = 0;
  let readVersion = 0;
  let queue: Promise<unknown> = Promise.resolve();
  const content = learningContent;
  function refreshClock(): void {
    now.value = Date.now() + offset;
  }
  const allMedia = computed(() => !!data.value && allMediaDone(data.value));
  const ready = computed(() => !!data.value && readyForSchedule(data.value));
  const postAvailable = computed(() => !!data.value && posttestAvailable(data.value, now.value));
  const progress = computed(() =>
    data.value
      ? Math.round(
          ((Number(data.value.pre !== null) +
            Object.values(data.value.media).filter(Boolean).length +
            Number(data.value.ai !== 'pending') +
            Number(data.value.post !== null)) /
            (learningContent.media.length + 3)) *
            100,
        )
      : 0,
  );
  function accept(result: LearningEnvelope): void {
    data.value = result.learning;
    offset = Date.parse(result.serverNow) - Date.now();
    aiAvailable.value = result.aiAvailable;
    refreshClock();
  }
  function reset(): void {
    generation++;
    readVersion++;
    data.value = null;
    loadedFor.value = null;
    error.value = '';
    busy.value = false;
    loading.value = false;
    aiAvailable.value = false;
    offset = 0;
    queue = Promise.resolve();
  }
  watch(() => auth.user?.id, reset, { flush: 'sync' });
  async function load(): Promise<void> {
    const user = auth.user;
    if (!user || user.role !== 'respondent') {
      reset();
      return;
    }
    const context = generation;
    const version = ++readVersion;
    loading.value = true;
    error.value = '';
    if (loadedFor.value !== user.id) data.value = null;
    try {
      await queue.catch(() => undefined);
      const result = await learningService.load(user);
      if (context !== generation || version !== readVersion || auth.user?.id !== user.id) return;
      accept(result);
      loadedFor.value = user.id;
    } catch (cause) {
      if (context === generation && version === readVersion) {
        data.value = null;
        loadedFor.value = null;
        error.value = cause instanceof Error ? cause.message : 'Pembelajaran belum dapat dimuat. Coba lagi.';
      }
    } finally {
      if (context === generation && version === readVersion) loading.value = false;
    }
  }
  async function change(action: (id: string) => Promise<LearningEnvelope>): Promise<void> {
    const user = auth.user;
    if (!user || user.role !== 'respondent' || !data.value || loadedFor.value !== user.id)
      throw new Error('Muat ulang pembelajaran untuk melanjutkan.');
    const context = generation;
    const task = queue
      .catch(() => undefined)
      .then(async () => {
        if (context !== generation || auth.user?.id !== user.id) throw new Error('Akun berubah. Muat ulang halaman.');
        busy.value = true;
        ++readVersion;
        loading.value = false;
        try {
          const result = await action(user.id);
          if (context !== generation || auth.user?.id !== user.id) throw new Error('Akun berubah. Muat ulang halaman.');
          accept(result);
          error.value = '';
        } finally {
          if (context === generation) busy.value = false;
        }
      });
    queue = task;
    return task;
  }
  const mutate = (action: LearningAction): Promise<void> =>
    change((id) =>
      learningService.mutate(
        id,
        action.action === 'answer' || action.action === 'submit'
          ? { ...action, revision: data.value?.assessmentRevisions?.[action.type] ?? 0 }
          : action,
      ),
    );
  const complete = (kind: MediaKind, progress?: FlipbookProgress): Promise<void> =>
    mutate({ action: 'complete', kind, confirmed: true, ...(progress ? { progress } : {}) });
  const saveAnswer = (type: AssessmentType, index: number, answer: number): Promise<void> =>
    mutate({ action: 'answer', type, index, answer, instrumentVersion: assessmentInstrument.version });
  const startAssessment = (type: AssessmentType): Promise<void> =>
    mutate({ action: 'startAssessment', type, instrumentVersion: assessmentInstrument.version });
  const submitAssessment = (type: AssessmentType): Promise<void> =>
    mutate({ action: 'submit', type, instrumentVersion: assessmentInstrument.version });
  const recordFlipbook = (progress: FlipbookProgress): Promise<void> => mutate({ action: 'flipbook', progress });
  const skipSimulation = (): Promise<void> => mutate({ action: 'simulationSkip' });
  const finishSimulation = (): Promise<void> => mutate({ action: 'simulationComplete' });
  const sendTurn = (
    scenario: number,
    message: string,
    requestId: string,
    turn: number,
    practiceId?: string,
  ): Promise<void> => change((id) => learningService.sendTurn(id, scenario, message, requestId, turn, practiceId));
  return {
    data,
    error,
    loading,
    busy,
    aiAvailable,
    loadedFor,
    now,
    content,
    allMedia,
    ready,
    postAvailable,
    progress,
    load,
    reset,
    complete,
    refreshClock,
    saveAnswer,
    startAssessment,
    submitAssessment,
    recordFlipbook,
    skipSimulation,
    finishSimulation,
    sendTurn,
  };
});
