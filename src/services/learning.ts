import { assessmentInstrument, knowledgeOnlyVersion, previousInstrumentVersion } from '../../shared/assessments';
export { defaultPosttestSettings, posttestAvailable, type PosttestSettings } from '../../shared/learning';
import { flipbookPageCount } from '../../shared/content';
import {
  applyLearningAction,
  applyPosttestSettings,
  defaultPosttestSettings,
  type PosttestSettings,
  freshLearning,
  newPractice,
  allMediaDone,
  readyForSchedule,
  type LearningAction,
  type LearningEnvelope,
  type LearningState,
  type Participant,
} from '../../shared/learning';

import { participantService } from './admin/participants';
import { cloudAssessmentService } from './assessments/cloud';
import { cloudLearningService } from './learning/cloud';
import { cloudSimulationService } from './simulation/cloud';
import { storageService } from './storage';

import { runtimeConfig } from '@/config/runtime';

export type { MediaKind, LearningState, Participant } from '../../shared/learning';
export { simulationScenarios, newPractice } from '../../shared/learning';
export { learningContent } from './learning-content';
const key = 'tamara:participants:v3';
const modeKey = 'tamara:posttest-mode';
function demoSettings(): PosttestSettings {
  const saved = storageService.read(modeKey);
  if (saved && typeof saved === 'object' && 'immediate' in saved && typeof saved.immediate === 'boolean'
    && 'revision' in saved && typeof saved.revision === 'number')
    return { immediate: saved.immediate, revision: saved.revision };
  return { ...defaultPosttestSettings };
}
let designState = freshLearning();
let designPath = '';
export function prepareDesignPreview(path: string): void {
  if (!runtimeConfig.designPreview || path === designPath) return;
  designPath = path;
  designState = {
    ...freshLearning(),
    pre: path === '/app/pretest' ? null : 80,
    media: { module: true, video: true },
    schedule: '2020-01-01T00:00:00+07:00',
    ai: path === '/app/simulation' ? 'pending' : 'skipped',
    post: path === '/app/results' ? 90 : null,
  };
  const media = path.split('/').pop();
  if (path.startsWith('/app/materials/') && (media === 'module' || media === 'video'))
    designState.media[media] = false;
}
const fixtures: Participant[] = [
  {
    id: 'sample-rina',
    name: 'Rina Pratiwi',
    email: 'rina@example.test',
    learning: { ...freshLearning(), pre: 67, media: { module: true, video: true }, ai: 'skipped' },
  },
  {
    id: 'sample-dewi',
    name: 'Dewi Lestari',
    email: 'dewi@example.test',
    learning: {
      ...freshLearning(),
      pre: 67,
      post: 100,
      media: { module: true, video: true },
      ai: 'completed',
    },
  },
  { id: 'sample-siti', name: 'Siti Rahma', email: 'siti@example.test', learning: { ...freshLearning(), pre: 33 } },
];
type DemoParticipant = Participant & {
  practices?: Pick<LearningState, 'practiceId' | 'scenario' | 'chat' | 'simulationFeedback' | 'lastTurnId'>[];
};
function readDemo(): DemoParticipant[] {
  const stored = storageService.read(key);
  if (stored === null) return structuredClone(fixtures);
  if (
    !Array.isArray(stored) ||
    !stored.every(
      (entry: unknown) =>
        entry &&
        typeof entry === 'object' &&
        'id' in entry &&
        typeof entry.id === 'string' &&
        'learning' in entry &&
        !!entry.learning &&
        typeof entry.learning === 'object',
    )
  )
    throw new Error('Data di perangkat ini tidak valid. Hubungi admin.');
  const people = stored as DemoParticipant[];
  const settings = demoSettings();
  for (const { learning } of people) {
    applyPosttestSettings(learning, settings);
    learning.media = { module: learning.media.module, video: learning.media.video };
    if (![previousInstrumentVersion, knowledgeOnlyVersion].includes(learning.draftInstrumentVersion)) continue;
    learning.draftInstrumentVersion = assessmentInstrument.version;
    for (const type of ['pretest', 'posttest'] as const) {
      if (learning.submissions[type]) continue;
      learning.drafts[type] = Object.fromEntries(
        Object.entries(learning.drafts[type] ?? {}).filter(([i]) => Number(i) < assessmentInstrument.knowledgeCount),
      );
    }
  }
  return people;
}
function writeDemo(people: Participant[]): void {
  storageService.write(key, people);
}
function envelope(learning: LearningState): LearningEnvelope {
  applyPosttestSettings(learning, demoSettings());
  return {
    learning: structuredClone(learning),
    serverNow: new Date().toISOString(),
    aiAvailable: true,
    scheduleEditsAllowed: false,
  };
}
function updateDemo(id: string, action: (state: LearningState) => LearningState): LearningEnvelope {
  const people = readDemo();
  const person = people.find((p) => p.id === id);
  if (!person) throw new Error('Sesi pembelajaran belum tersedia. Muat ulang halaman.');
  person.learning = action(person.learning);
  writeDemo(people);
  return envelope({ ...person.learning, ...person.practices?.at(-1) });
}
export const learningService = {
  async load(user: { id: string; name: string; email: string }): Promise<LearningEnvelope> {
    if (runtimeConfig.designPreview) return envelope(designState);
    if (runtimeConfig.cloud) return cloudLearningService.load();
    const people = readDemo();
    let person = people.find((p) => p.id === user.id);
    if (!person) {
      const sample = people.find((p) => p.id.startsWith('sample-') && p.email === user.email);
      person = { ...user, learning: sample ? structuredClone(sample.learning) : freshLearning() };
      if (sample) people.splice(people.indexOf(sample), 1);
      people.push(person);
      writeDemo(people);
    }
    return envelope({ ...person.learning, ...person.practices?.at(-1) });
  },
  async mutate(id: string, action: LearningAction): Promise<LearningEnvelope> {
    if (runtimeConfig.designPreview) {
      applyPosttestSettings(designState, demoSettings());
      designState = applyLearningAction(designState, action, Date.now(), flipbookPageCount);
      return envelope(designState);
    }
    if (runtimeConfig.cloud) {
      switch (action.action) {
        case 'answer':
          return cloudAssessmentService.saveAnswer(
            action.type,
            action.index,
            action.answer,
            action.instrumentVersion,
            undefined,
            action.revision,
          );
        case 'startAssessment':
          return cloudAssessmentService.start(action.type, action.instrumentVersion);
        case 'submit':
          return cloudAssessmentService.submit(action.type, action.instrumentVersion, undefined, action.revision);
        case 'complete':
          return cloudLearningService.complete(action.kind, action.progress);
        case 'flipbook':
          return cloudLearningService.recordFlipbook(action.progress);
        case 'simulationSkip':
          return cloudSimulationService.skip();
        case 'simulationComplete':
          return cloudSimulationService.complete();
      }
    }
    return updateDemo(id, (state) => applyLearningAction(state, action, Date.now(), flipbookPageCount));
  },
  async sendTurn(
    id: string,
    scenario: number,
    message: string,
    requestId: string,
    turn: number,
    practiceId?: string,
  ): Promise<LearningEnvelope> {
    if (runtimeConfig.cloud)
      return cloudSimulationService.sendTurn({
        scenario,
        message,
        requestId,
        turn,
        ...(practiceId ? { practiceId } : {}),
      });
    const update = (state: LearningState): LearningState => {
      if (state.lastTurnId === requestId) return state;
      if (!allMediaDone(state) || state.ai !== (practiceId ? 'completed' : 'pending') || state.chat.length >= 6)
        throw new Error('Simulasi belum tersedia atau sudah selesai.');
      if (state.scenario !== null && state.scenario !== scenario) throw new Error('Skenario sudah dipilih.');
      if (
        !Number.isInteger(scenario) ||
        scenario < 0 ||
        scenario > 1 ||
        !message.trim() ||
        message.length > 500 ||
        state.chat.length / 2 !== turn
      )
        throw new Error('Balasan tidak valid. Muat ulang percakapan.');
      const reply = [
        'Terima kasih sudah mendengarkan, Bu Guru.',
        'Saya ingin bercerita pelan-pelan.',
        'Tinjau apakah balasan memberi ruang untuk didengar dan menggunakan bahasa yang tenang. Ini respons contoh, bukan penilaian AI.',
      ][turn]!;
      return {
        ...state,
        scenario,
        lastTurnId: requestId,
        simulationFeedback: turn === 2 ? { summary: reply, strengths: [], improvements: [] } : null,
        chat: [...state.chat, { role: 'user', text: message.trim() }, { role: 'assistant', text: reply }],
      };
    };
    if (runtimeConfig.designPreview) {
      designState = update(
        practiceId && designState.practiceId !== practiceId ? newPractice(designState, practiceId) : designState,
      );
      return envelope(designState);
    }
    if (practiceId) {
      const people = readDemo();
      const person = people.find((entry) => entry.id === id);
      if (!person) throw new Error('Sesi pembelajaran belum tersedia. Muat ulang halaman.');
      const practices = (person.practices ??= []);
      const latest = practices.at(-1);
      const continuing = latest?.practiceId === practiceId;
      if (!continuing && practices.some((item) => item.practiceId === practiceId))
        throw new Error('Sesi latihan sudah berubah. Muat ulang simulasi.');
      const state = update(continuing ? { ...person.learning, ...latest } : newPractice(person.learning, practiceId));
      const practice = {
        practiceId,
        scenario: state.scenario,
        chat: state.chat,
        simulationFeedback: state.simulationFeedback,
        lastTurnId: state.lastTurnId,
      };
      if (continuing) practices[practices.length - 1] = practice;
      else practices.push(practice);
      writeDemo(people);
      return envelope(state);
    }
    return updateDemo(id, update);
  },
  async list() {
    if (runtimeConfig.cloud) return participantService.listAll();
    const posttestSettings = demoSettings();
    const people = runtimeConfig.designPreview ? structuredClone(fixtures) : readDemo();
    for (const person of people) applyPosttestSettings(person.learning, posttestSettings);
    return { people, posttestSettings, scheduleEditsAllowed: !posttestSettings.immediate, serverNow: new Date().toISOString() };
  },
  async getPosttestMode(): Promise<PosttestSettings> {
    return runtimeConfig.cloud ? participantService.getPosttestMode() : demoSettings();
  },
  async setPosttestMode(input: PosttestSettings): Promise<PosttestSettings> {
    if (runtimeConfig.cloud) return participantService.setPosttestMode(input);
    const current = demoSettings();
    if (current.revision !== input.revision) throw new Error('Mode berubah. Perbarui data sebelum mencoba lagi.');
    const next = { immediate: input.immediate, revision: current.revision + 1 };
    storageService.write(modeKey, next);
    return next;
  },
  async schedule(id: string, value: string, expectedSchedule: string): Promise<Participant> {
    if (runtimeConfig.designPreview) {
      const person = fixtures.find((entry) => entry.id === id);
      if (!person) throw new Error('Peserta preview tidak ditemukan.');
      person.learning.schedule = value;
      return structuredClone(person);
    }
    if (runtimeConfig.cloud) return participantService.setSchedule({ uid: id, value, expectedSchedule });
    const people = readDemo();
    const person = people.find((p) => p.id === id);
    if (!person || !readyForSchedule(person.learning) || person.learning.post !== null)
      throw new Error('Peserta belum siap atau posttest sudah selesai.');
    if (person.learning.immediatePosttest || person.learning.aiDecidedAt)
      throw new Error('Akses posttest sudah diatur otomatis.');
    if (person.learning.posttestStarted || (person.learning.assessmentRevisions?.posttest ?? 0) > 0)
      throw new Error('Post-test sudah dimulai. Jadwal tidak dapat diubah.');
    if (person.learning.schedule !== expectedSchedule) throw new Error('Jadwal berubah. Muat ulang data.');
    if (!Number.isFinite(Date.parse(value))) throw new Error('Tanggal dan waktu tidak valid.');
    person.learning.schedule = value;
    writeDemo(people);
    return structuredClone(person);
  },
};
