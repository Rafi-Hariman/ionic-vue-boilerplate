import {
  assessmentInstrument,
  type AssessmentResult,
  createAssessmentSubmission,
  isValidAssessmentAnswer,
  type AssessmentSubmission,
  type AssessmentType,
} from './assessments.js';
import { parseFlipbookProgress, type FlipbookProgress, type FlipbookSession } from './flipbook.js';

export type MediaKind = 'module' | 'video';
export interface LearningState {
  pre: number | null;
  post: number | null;
  media: Record<MediaKind, boolean>;
  ai: 'pending' | 'skipped' | 'completed';
  schedule: string;
  immediatePosttest?: boolean;
  posttestStarted?: boolean;
  drafts: Record<string, Record<number, number>>;
  draftInstrumentVersion: string;
  submissions: Record<AssessmentType, AssessmentSubmission | null>;
  chat: { role: 'user' | 'assistant'; text: string }[];
  scenario: number | null;
  flipbook: FlipbookSession | null;
  mediaConfirmedAt: Partial<Record<MediaKind, string>>;
  aiDecidedAt: string | null;
  lastTurnId: string | null;
  practiceId?: string;
  scoresRedacted?: boolean;
  results?: Record<AssessmentType, AssessmentResult | null>;
  assessmentVersions?: Record<AssessmentType, string | null>;
  assessmentRevisions?: Record<AssessmentType, number>;
  simulationFeedback?: { summary: string; strengths: string[]; improvements: string[] } | null;
}
export interface Participant {
  id: string;
  name: string;
  email: string;
  learning: LearningState;
}
export interface LearningEnvelope {
  learning: LearningState;
  serverNow: string;
  aiAvailable: boolean;
  scheduleEditsAllowed: boolean;
}
export const simulationScenarios = [
  { title: 'Sinta, 5 tahun', opening: 'Bu Guru, Sinta tidak mau pulang. Ada rahasia yang bikin Sinta takut.' },
  {
    title: 'Dimas, 4 tahun',
    opening: 'Bu Guru, Dimas takut ditinggal sendiri. Boleh duduk di sini dulu?',
  },
] as const;
export function freshLearning(): LearningState {
  return {
    pre: null,
    post: null,
    media: { module: false, video: false },
    ai: 'pending',
    schedule: '',
    drafts: { pretest: {}, posttest: {} },
    draftInstrumentVersion: assessmentInstrument.version,
    submissions: { pretest: null, posttest: null },
    chat: [],
    scenario: null,
    flipbook: null,
    mediaConfirmedAt: {},
    aiDecidedAt: null,
    lastTurnId: null,
  };
}
export function allMediaDone(state: LearningState): boolean {
  return state.pre !== null && state.media.module && state.media.video;
}
export function newPractice(state: LearningState, practiceId: string): LearningState {
  return { ...state, practiceId, chat: [], scenario: null, simulationFeedback: null, lastTurnId: null };
}
export function readyForSchedule(state: LearningState): boolean {
  return allMediaDone(state) && (state.ai === 'completed' || state.ai === 'skipped');
}
export interface PosttestSettings {
  immediate: boolean;
  revision: number;
}
export const defaultPosttestSettings: PosttestSettings = { immediate: true, revision: 0 };

export function applyPosttestSettings(state: LearningState, settings: Pick<PosttestSettings, 'immediate'>): void {
  state.immediatePosttest = settings.immediate;
  const decision = Date.parse(state.aiDecidedAt ?? '');
  if (Number.isFinite(decision)) state.schedule = new Date(decision + 7 * 86400000).toISOString();
}
export function posttestAvailable(state: LearningState, now: number): boolean {
  if (!readyForSchedule(state)) return false;
  return state.posttestStarted === true ||
    (state.immediatePosttest ?? defaultPosttestSettings.immediate) ||
    Date.parse(state.schedule) <= now;
}
export type LearningAction =
  | {
      action: 'answer';
      type: AssessmentType;
      index: number;
      answer: number;
      instrumentVersion: string;
      revision?: number;
    }
  | { action: 'submit' | 'startAssessment'; type: AssessmentType; instrumentVersion: string; revision?: number }
  | { action: 'complete'; kind: MediaKind; confirmed: true; progress?: FlipbookProgress }
  | { action: 'flipbook'; progress: FlipbookProgress }
  | { action: 'simulationSkip' | 'simulationComplete' };
export function applyLearningAction(
  current: LearningState,
  input: LearningAction,
  now: number,
  totalPages: number,
  server = false,
): LearningState {
  const state = structuredClone(current);
  const at = new Date(now).toISOString();
  if (input.action === 'answer' || input.action === 'submit' || input.action === 'startAssessment') {
    if (input.type !== 'pretest' && input.type !== 'posttest') throw new Error('Jenis evaluasi tidak valid.');
    if (
      input.instrumentVersion !== assessmentInstrument.version ||
      state.draftInstrumentVersion !== assessmentInstrument.version
    )
      throw new Error('Versi instrumen berbeda. Hubungi peneliti.');
    const key = input.type === 'pretest' ? 'pre' : 'post';
    if (state[key] !== null || state.submissions[input.type]) {
      if (input.action === 'submit' || input.action === 'startAssessment') return state; // A retry cannot create a second final submission.
      throw new Error('Jawaban final tidak dapat diubah.');
    }
    if (input.type === 'posttest' && !posttestAvailable(state, now))
      throw new Error('Posttest belum tersedia. Muat ulang status.');
    state.assessmentVersions = {
      pretest: null,
      posttest: null,
      ...state.assessmentVersions,
      [input.type]: assessmentInstrument.version,
    };
    if (input.type === 'posttest') state.posttestStarted = true;
    if (input.action === 'startAssessment') return state;
    if (input.action === 'answer') {
      if (!isValidAssessmentAnswer(input.index, input.answer)) throw new Error('Pilihan jawaban tidak valid.');
      state.drafts[input.type]![input.index] = input.answer;
    } else {
      const submission = createAssessmentSubmission(input.type, state.drafts[input.type] ?? {});
      submission.submittedAt = at;
      submission.timestampSource = server ? 'server' : 'device';
      state.submissions[input.type] = submission;
      state[key] = submission.knowledgeScore;
    }
  } else if (input.action === 'complete' || input.action === 'flipbook') {
    if (state.pre === null) throw new Error('Selesaikan pretest terlebih dahulu.');
    if (input.action === 'flipbook' || input.kind === 'module') {
      const progress = parseFlipbookProgress(input.progress);
      if (!progress || progress.total !== totalPages || !progress.visited.includes(progress.page))
        throw new Error('Progres buku tidak valid. Muat ulang buku.');
      const previous = state.flipbook;
      progress.visited = [...new Set([...(previous?.progress.visited ?? []), ...progress.visited])];
      progress.missions = [...new Set([...(previous?.progress.missions ?? []), ...progress.missions])];
      const logs = previous?.logs.slice() ?? [];
      if (previous?.progress.page !== progress.page) logs.push({ type: 'page', value: progress.page, at });
      for (const mission of progress.missions)
        if (!previous?.progress.missions.includes(mission)) logs.push({ type: 'mission', value: mission, at });
      state.flipbook = { progress, logs: logs.slice(-200) };
      if (input.action === 'complete' && !progress.visited.includes(totalPages))
        throw new Error('Capai halaman terakhir sebelum mengonfirmasi.');
    }
    if (input.action === 'complete') {
      if (!['module', 'video'].includes(input.kind) || input.confirmed !== true)
        throw new Error('Konfirmasi media tidak valid.');
      state.media[input.kind] = true;
      state.mediaConfirmedAt[input.kind] ??= at;
    }
  } else {
    if (!allMediaDone(state)) throw new Error('Selesaikan kedua materi terlebih dahulu.');
    const decision = input.action === 'simulationSkip' ? 'skipped' : 'completed';
    if (state.ai !== 'pending') {
      if (state.ai === decision) return state;
      throw new Error('Pilihan simulasi sudah dicatat.');
    }
    if (decision === 'completed' && state.chat.filter((m) => m.role === 'user').length < 3)
      throw new Error('Selesaikan tiga giliran percakapan terlebih dahulu.');
    state.ai = decision;
    state.aiDecidedAt = at;
    applyPosttestSettings(state, { immediate: state.immediatePosttest ?? defaultPosttestSettings.immediate });
  }
  return state;
}
