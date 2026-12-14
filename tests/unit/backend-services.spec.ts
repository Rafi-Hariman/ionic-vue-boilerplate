import type { DecodedIdToken } from 'firebase-admin/auth';
import { Timestamp } from 'firebase-admin/firestore';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import handler from '../../api/tamara';
import { authenticate, type AuthContext } from '../../server/auth/context';
import { canonicalParticipant } from '../../server/repositories/participants';
import { setSchedule, setPosttestMode } from '../../server/services/admin';
import { executeCommand } from '../../server/services/commands';
import { getLearning, mutateLearning } from '../../server/services/learning';
import { assessmentInstrument } from '../../shared/assessments';
import { freshLearning, simulationScenarios, type LearningState } from '../../shared/learning';

const mocks = vi.hoisted(() => {
  const documents = new Map<string, Record<string, unknown>>();
  function ref(path: string) {
    return {
      path,
      id: path.split('/').at(-1),
      collection: (name: string) => ({ doc: (id: string) => ref(path + '/' + name + '/' + id) }),
      get: async () => snapshot(path),
    };
  }
  function snapshot(path: string) {
    return {
      exists: documents.has(path),
      data: () => documents.get(path),
      get: (key: string) => documents.get(path)?.[key],
    };
  }
  const writes = vi.fn();
  const transaction = {
    get: async (reference: { path: string }) => snapshot(reference.path),
    create: (reference: { path: string }, data: Record<string, unknown>) => {
      writes(reference.path);
      documents.set(reference.path, data);
    },
    set: (reference: { path: string }, data: Record<string, unknown>) => {
      writes(reference.path);
      documents.set(reference.path, { ...documents.get(reference.path), ...data });
    },
    update: (reference: { path: string }, data: Record<string, unknown>) => {
      writes(reference.path);
      documents.set(reference.path, { ...documents.get(reference.path), ...data });
    },
  };
  function query(name: string, cursor = '', limit = 100) {
    return {
      orderBy: () => query(name, cursor, limit),
      limit: (count: number) => query(name, cursor, count),
      startAfter: (id: string) => query(name, id, limit),
      get: async () => {
        const docs = [...documents.keys()]
          .filter((path) => path.startsWith(name + '/') && path.slice(name.length + 1) > cursor)
          .sort()
          .slice(0, limit)
          .map((path) => ({ ...snapshot(path), id: path.slice(name.length + 1) }));
        return { docs, size: docs.length };
      },
    };
  }
  const db = {
    collection: (name: string) => ({ ...query(name), doc: (id: string) => ref(`${name}/${id}`) }),
    runTransaction: async <T>(fn: (tx: typeof transaction) => Promise<T>) => fn(transaction),
  };
  return { documents, writes, db, verify: vi.fn(), reply: vi.fn() };
});
vi.mock('../../server/firebase', () => ({
  adminServices: () => ({ db: mocks.db, auth: { verifyIdToken: mocks.verify } }),
}));
vi.mock('../../server/gemini', () => ({
  aiConfigured: () => true,
  containsPrivateOrRealCaseDetails: (message: string) =>
    /kasus nyata|murid saya|siswa saya|siswi saya|anak saya/i.test(message),
  outOfScopeReply: 'Simulasi hanya untuk latihan komunikasi fiktif.',
  privacyReply: 'Jangan kirim detail kasus nyata.',
  simulationReply: mocks.reply,
}));
const token = {
  uid: 'respondent',
  name: 'Sample',
  email: 'sample@example.test',
  email_verified: true,
  firebase: { sign_in_provider: 'google.com' },
} as DecodedIdToken;
const respondent: AuthContext = { token, admin: false };
const admin: AuthContext = { token: { ...token, uid: 'admin' }, admin: true };
function persisted(): LearningState {
  return canonicalParticipant(
    'respondent',
    mocks.documents.get('users/respondent') ?? {},
    mocks.documents.get('progress/respondent') ?? {},
    mocks.documents.get('assessments/respondent/attempts/pretest'),
    mocks.documents.get('assessments/respondent/attempts/posttest'),
    mocks.documents.get('simulationAttempts/respondent/attempts/current'),
  ).learning;
}
function store(state: LearningState) {
  mocks.documents.set('users/respondent', { uid: token.uid, displayName: token.name, email: token.email });
  mocks.documents.set('progress/respondent', {
    pretestCompletedAt: state.pre === null ? null : Timestamp.now(),
    posttestCompletedAt: state.post === null ? null : Timestamp.now(),
    moduleCompletedAt: state.media.module ? Timestamp.now() : null,
    videoCompletedAt: state.media.video ? Timestamp.now() : null,
    simulationDecision: state.ai === 'pending' ? 'not_decided' : state.ai,
  });
  mocks.documents.delete('simulationAttempts/respondent/attempts/current');
}
function ready() {
  return { ...freshLearning(), pre: 80, media: { module: true, video: true }, ai: 'skipped' as const };
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.documents.clear();
  mocks.documents.set('admins/admin', { active: true });
  mocks.verify.mockResolvedValue(token);
  vi.stubEnv('TAMARA_BACKEND_ENABLED', 'true');
  vi.stubEnv('TAMARA_APP_ORIGIN', 'https://example.test');
});
afterEach(() => vi.unstubAllEnvs());
describe('backend auth and business rules', () => {
  it('paginates admin records without exposing them to participants', async () => {
    for (let index = 0; index < 102; index++) {
      const id = 'participant-' + String(index).padStart(3, '0');
      mocks.documents.set('users/' + id, {
        id,
        displayName: 'Peserta',
        email: 'sample@example.test',
        learning: ready(),
        aiAttempts: 3,
      });
    }
    mocks.documents.set('admins/participant-050', { active: true });
    const request = (cursor = '') =>
      new Request('https://example.test/api/tamara?resource=admin/participants&cursor=' + cursor, {
        headers: { Authorization: 'Bearer test-token' },
      });
    expect((await handler.fetch(request())).status).toBe(403);
    mocks.verify.mockResolvedValue(admin.token);
    const first = await handler.fetch(request());
    expect(first.status).toBe(200);
    const body = (await first.json()) as { data: { people: Record<string, unknown>[]; cursor: string } };
    expect(body.data.people).toHaveLength(100);
    expect(body.data.cursor).toBe('participant-100');
    expect(body.data.people.some((person) => person.id === 'participant-050')).toBe(false);
    expect(body.data.people[0]).not.toHaveProperty('aiAttempts');
    const last = await handler.fetch(request(body.data.cursor));
    expect(await last.json()).toMatchObject({ data: { people: [{ id: 'participant-101' }], cursor: null } });
    mocks.documents.set('admins/admin', { active: false });
    expect((await handler.fetch(request())).status).toBe(403);
  });
  it.each(['skipped', 'completed'] as const)('persists the full HTTP journey with simulation %s', async (decision) => {
    let clock = Date.parse('2026-01-18T01:00:00Z');
    vi.spyOn(Date, 'now').mockImplementation(() => clock);
    const call = async (resource: string, method: string, body?: unknown) => {
      const response = await handler.fetch(
        new Request(`https://example.test/api/tamara?resource=${resource}`, {
          method,
          headers: {
            Authorization: 'Bearer test-token',
            Origin: 'https://example.test',
            'Content-Type': 'application/json',
          },
          ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        }),
      );
      const result: unknown = await response.json();
      expect(response.status, JSON.stringify(result)).toBe(200);
      return result;
    };
    await call('profile', 'POST', {});
    await call('assessments/start', 'POST', { type: 'pretest', instrumentVersion: assessmentInstrument.version });
    for (const type of ['pretest', 'posttest'] as const) {
      for (let index = 0; index < assessmentInstrument.questions.length; index++) {
        await call('assessments/answers', 'PUT', {
          type,
          index,
          answer: 0,
          instrumentVersion: assessmentInstrument.version,
          revision: persisted().assessmentRevisions?.[type] ?? 0,
        });
      }
      const submission = {
        type,
        instrumentVersion: assessmentInstrument.version,
        revision: persisted().assessmentRevisions?.[type] ?? 0,
      };
      await call('assessments/submissions', 'POST', submission);

      const original = structuredClone(persisted().submissions[type]);
      await call('assessments/submissions', 'POST', submission);
      expect(persisted().submissions[type]).toEqual(original);
      expect(original?.attitudeScore).toBe(34);
      expect(original?.timestampSource).toBe('server');
      if (type === 'posttest') break;
      const progress = { page: 17, total: 17, visited: [1, 17], missions: ['mission-1'] };
      await call('learning/flipbook', 'PUT', { progress: { ...progress, missions: [] } });
      await call('learning/media', 'PUT', { kind: 'module', confirmed: true, progress: { ...progress, missions: [] } });
      await call('learning/media', 'PUT', { kind: 'video', confirmed: true });
      if (decision === 'completed') {
        for (let turn = 0; turn < 3; turn++) {
          mocks.reply.mockResolvedValue({ disposition: turn === 2 ? 'reflect' : 'continue', text: 'Balasan latihan.' });
          clock += 6000;
          await call('simulation/turns', 'POST', {
            scenario: 0,
            message: 'Saya mendengarkan.',
            requestId: `journey-request-${turn}`,
            turn,
          });
        }
      }
      await call('simulation/decision', 'PUT', {
        action: decision === 'skipped' ? 'simulationSkip' : 'simulationComplete',
      });
      expect(persisted().ai).toBe(decision);
      await call('assessments/start', 'POST', { type: 'posttest', instrumentVersion: assessmentInstrument.version });
    }
    const loaded = await call('learning', 'GET');
    const stored = persisted();
    expect(loaded).toMatchObject({
      data: {
        learning: {
          pre: stored.submissions.pretest?.knowledgeScore,
          post: stored.submissions.posttest?.knowledgeScore,
          scoresRedacted: false,
          ai: decision,
          submissions: { pretest: null, posttest: null },
          drafts: { pretest: {}, posttest: {} },
          results: {
            pretest: { attitudeScore: 34 },
            posttest: {
              attitudeScore: 34,
              correct: 3,
              total: 10,
              review: expect.arrayContaining([
                {
                  number: 1,
                  title: assessmentInstrument.questions[0]!.title,
                  correctAnswer: assessmentInstrument.questions[0]!.options[1],
                },
              ]),
            },
          },
        },
      },
    });
    expect(stored.submissions.pretest).not.toBeNull();
    expect(stored.submissions.posttest).not.toBeNull();
    expect(stored.media).toEqual({ module: true, video: true });
    expect(stored.chat).toHaveLength(decision === 'completed' ? 6 : 0);
    mocks.verify.mockResolvedValue({ ...token, uid: 'another-participant' });
    const other = await handler.fetch(
      new Request('https://example.test/api/tamara?resource=learning', {
        headers: { Authorization: 'Bearer test-token' },
      }),
    );
    expect(other.status).toBe(404);
  });
  it('preserves legacy finals, draft versions and canonical module history', async () => {
    store(ready());
    const progress = mocks.documents.get('progress/respondent')!;
    progress.moduleReadUnitIds = ['existing-chapter'];
    const old = {
      kind: 'pretest',
      instrumentVersion: 'development-dummy-v1',
      answers: { 'dev-1': 'dev-1-0' },
      completedAt: Timestamp.now(),
      score: 67,
      questionCount: 3,
      revision: 4,
    };
    mocks.documents.set('assessments/respondent/attempts/pretest', old);
    expect(persisted().pre).toBe(67);
    expect(persisted().assessmentVersions?.pretest).toBe('development-dummy-v1');
    expect(persisted().submissions.pretest).toBeNull();
    await mutateLearning(respondent, { action: 'complete', kind: 'video', confirmed: true });
    expect(mocks.documents.get('progress/respondent')!.moduleReadUnitIds).toEqual(['existing-chapter']);
    expect(mocks.documents.get('assessments/respondent/attempts/pretest')).toEqual(old);
    store(freshLearning());
    mocks.documents.set('assessments/respondent/attempts/pretest', { ...old, completedAt: null });
    await expect(
      mutateLearning(respondent, {
        action: 'startAssessment',
        type: 'pretest',
        instrumentVersion: assessmentInstrument.version,
      }),
    ).rejects.toMatchObject({ status: 409 });
    expect(mocks.documents.get('assessments/respondent/attempts/pretest')!.instrumentVersion).toBe(
      'development-dummy-v1',
    );
  });
  it('rejects stale assessment revisions without changing saved answers', async () => {
    store(freshLearning());
    const base = { type: 'pretest' as const, instrumentVersion: assessmentInstrument.version };
    await mutateLearning(respondent, { ...base, action: 'startAssessment' });
    const answer = { ...base, action: 'answer' as const, index: 0, answer: 1, revision: 1 };
    await mutateLearning(respondent, answer);
    await expect(mutateLearning(respondent, { ...answer, answer: 2 })).rejects.toMatchObject({ status: 409 });
    expect(persisted().drafts.pretest?.[0]).toBe(1);
  });
  it('preserves completion recorded on progress when the legacy attempt is absent', async () => {
    store(ready());
    mocks.writes.mockClear();
    await mutateLearning(respondent, {
      action: 'startAssessment',
      type: 'pretest',
      instrumentVersion: assessmentInstrument.version,
    });
    expect(mocks.writes).not.toHaveBeenCalled();
    expect(mocks.documents.has('assessments/respondent/attempts/pretest')).toBe(false);
  });
  it('accepts only the configured deployment origin in addition to the production origin', async () => {
    vi.stubEnv('VERCEL_URL', 'tamara-preview.vercel.app');
    const request = (origin: string) =>
      new Request('https://tamara-preview.vercel.app/api/tamara', {
        headers: { Authorization: 'Bearer test-token', Origin: origin },
      });
    await expect(authenticate(request('https://tamara-preview.vercel.app'))).resolves.toMatchObject({ admin: false });
    await expect(authenticate(request('https://untrusted.vercel.app'))).rejects.toMatchObject({ status: 403 });
  });
  it('checks admin access and the mode revision, and keeps started posttests open', async () => {
    store(ready());
    const input = { immediate: false, revision: 0 };
    await expect(setPosttestMode(respondent, input)).rejects.toMatchObject({ status: 403 });
    const start = { action: 'startAssessment', type: 'posttest', instrumentVersion: assessmentInstrument.version } as const;
    await mutateLearning(respondent, start);
    await expect(setPosttestMode(admin, input)).resolves.toEqual({ immediate: false, revision: 1 });
    await expect(setPosttestMode(admin, input)).rejects.toMatchObject({ status: 409 });
    await expect(mutateLearning(respondent, start)).resolves.toMatchObject({ learning: { posttestStarted: true } });
  });
  it('opens research posttests exactly seven days after the first simulation decision', async () => {
    store({ ...ready(), ai: 'pending' });
    await setPosttestMode(admin, { immediate: false, revision: 0 });
    const now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now);
    await mutateLearning(respondent, { action: 'simulationSkip' });
    const start = { action: 'startAssessment', type: 'posttest', instrumentVersion: assessmentInstrument.version } as const;
    clock.mockReturnValue(now + 7 * 86400000 - 1);
    await expect(mutateLearning(respondent, start)).rejects.toMatchObject({ status: 409 });
    clock.mockReturnValue(now + 7 * 86400000);
    await expect(mutateLearning(respondent, start)).resolves.toMatchObject({ learning: { posttestStarted: true } });
  });
  it('rejects a past schedule without persisting it', async () => {
    mocks.documents.set('settings/posttest', { immediate: false, revision: 1 });
    store(ready());
    await expect(
      setSchedule(admin, { uid: token.uid, value: '2020-01-18T09:00:00+07:00', expectedSchedule: '' }),
    ).rejects.toMatchObject({ status: 400 });
    expect(mocks.writes).not.toHaveBeenCalled();
  });
  it('finishes an existing React conversation without truncating its transcript', async () => {
    store({ ...ready(), ai: 'pending' });
    const messages = [
      { role: 'model', text: 'Pembukaan' },
      ...Array.from({ length: 4 }, () => [
        { role: 'user', text: 'Saya mendengarkan.' },
        { role: 'model', text: 'Terima kasih.' },
      ]).flat(),
    ];
    mocks.documents.set('simulationAttempts/respondent/attempts/current', {
      scenarioId: 'sinta',
      messages,
      requestCount: 4,
    });
    mocks.reply.mockResolvedValue({ disposition: 'reflect', text: 'Refleksi latihan.' });
    await executeCommand(respondent, { action: 'simulationComplete' });
    expect(mocks.documents.get('simulationAttempts/respondent/attempts/current')!.messages).toEqual(messages);
    expect(persisted().ai).toBe('completed');
    expect(mocks.reply).toHaveBeenCalledTimes(1);
  });
  it('verifies revocation, rejects invalid providers and enforces origin and activation', async () => {
    const request = () =>
      new Request('https://example.test/api/tamara', {
        headers: { Authorization: 'Bearer test-token', Origin: 'https://example.test' },
      });
    expect((await authenticate(request())).token.uid).toBe('respondent');
    expect(mocks.verify).toHaveBeenCalledWith('test-token', true);
    mocks.verify.mockRejectedValueOnce(new Error('revoked'));
    await expect(authenticate(request())).rejects.toMatchObject({ status: 401 });
    mocks.verify.mockResolvedValueOnce({ ...token, firebase: { sign_in_provider: 'password' } });
    await expect(authenticate(request())).rejects.toMatchObject({ status: 403 });
    mocks.verify.mockResolvedValueOnce({ ...token, email_verified: false });
    await expect(authenticate(request())).rejects.toMatchObject({ status: 403 });
    vi.stubEnv('TAMARA_APP_ORIGIN', 'https://other.test');
    await expect(authenticate(request())).rejects.toMatchObject({ status: 403 });
    vi.stubEnv('TAMARA_BACKEND_ENABLED', 'false');
    await expect(authenticate(request())).rejects.toMatchObject({ status: 503 });
  });
  it('creates profiles only on POST sync and isolates participant identity from request payload', async () => {
    await expect(getLearning(respondent)).rejects.toMatchObject({ status: 404 });
    expect(mocks.writes).not.toHaveBeenCalled();
    await executeCommand(respondent, { action: 'profile', uid: 'another-user' });
    expect(mocks.documents.has('users/respondent')).toBe(true);
    expect(mocks.documents.has('users/another-user')).toBe(false);
    const writes = mocks.writes.mock.calls.length;
    await getLearning(respondent);
    expect(mocks.writes).toHaveBeenCalledTimes(writes);
    await expect(getLearning(admin)).rejects.toMatchObject({ status: 403 });
  });
  it('hides scores until posttest and enforces locked posttest and immutable final answers', async () => {
    const state = { ...ready(), ai: 'pending' as const };
    store(state);
    const result = await getLearning(respondent);
    expect(result.learning).toMatchObject({
      pre: 0,
      scoresRedacted: true,
      submissions: { pretest: null, posttest: null },
    });
    expect(persisted().pre).toBe(0);
    await expect(
      mutateLearning(respondent, {
        action: 'startAssessment',
        type: 'posttest',
        instrumentVersion: assessmentInstrument.version,
      }),
    ).rejects.toMatchObject({ status: 409 });
    await expect(
      mutateLearning(respondent, {
        action: 'answer',
        type: 'pretest',
        index: 0,
        answer: 0,
        instrumentVersion: assessmentInstrument.version,
      }),
    ).rejects.toMatchObject({ status: 409 });
    expect(mocks.writes).not.toHaveBeenCalled();
  });
  it('allows audited schedule changes while enforcing concurrency and current admin access', async () => {
    mocks.documents.set('settings/posttest', { immediate: false, revision: 1 });
    store(ready());
    const input = { uid: token.uid, value: '2027-01-18T09:00:00+07:00', expectedSchedule: '' };
    await expect(setSchedule(respondent, input)).rejects.toMatchObject({ status: 403 });
    await expect(setSchedule(admin, { ...input, expectedSchedule: 'stale' })).rejects.toMatchObject({ status: 409 });
    await setSchedule(admin, input);
    const updatedInput = { ...input, value: '2027-01-19T09:00:00+07:00', expectedSchedule: input.value };
    await setSchedule(admin, updatedInput);
    const doc = mocks.documents.get('progress/respondent')!;
    expect(doc.posttestScheduleUpdatedBy).toBe('admin');
    expect(doc.ionicScheduleAudit).toHaveLength(2);
    const writes = mocks.writes.mock.calls.length;
    await setSchedule(admin, updatedInput);
    expect(mocks.writes).toHaveBeenCalledTimes(writes);
    await expect(setSchedule(admin, { ...updatedInput, value: '2027-01-20T09:00:00+07:00' })).rejects.toMatchObject({
      status: 409,
    });
    mocks.documents.set('admins/admin', { active: false });
    await expect(setSchedule(admin, input)).rejects.toMatchObject({ status: 403 });
  });
  it('rejects premature or invalid schedules and pending AI decisions', async () => {
    store(freshLearning());
    const input = { uid: token.uid, value: '2027-01-18T09:00:00+07:00', expectedSchedule: '' };
    await expect(setSchedule(admin, input)).rejects.toMatchObject({ status: 409 });
    store(ready());
    await expect(setSchedule(admin, { ...input, value: '2027-02-30T09:00:00+07:00' })).rejects.toMatchObject({
      status: 400,
    });
    mocks.documents.set('simulationAttempts/respondent/attempts/current', {
      busyUntil: Timestamp.fromMillis(Date.now() + 90000),
    });
    await expect(mutateLearning(respondent, { action: 'simulationSkip' })).rejects.toMatchObject({ status: 409 });
    expect(mocks.writes).not.toHaveBeenCalled();
  });
  it('does not change a published schedule after the post-test has started', async () => {
    mocks.documents.set('settings/posttest', { immediate: false, revision: 1 });
    store(ready());
    const first = { uid: token.uid, value: '2027-01-18T09:00:00+07:00', expectedSchedule: '' };
    await setSchedule(admin, first);
    mocks.documents.set('assessments/respondent/attempts/posttest', {
      startedAt: Timestamp.now(),
      completedAt: null,
      revision: 1,
    });
    const writes = mocks.writes.mock.calls.length;
    await expect(
      setSchedule(admin, { ...first, value: '2027-01-19T09:00:00+07:00', expectedSchedule: first.value }),
    ).rejects.toMatchObject({ status: 409 });
    expect(mocks.writes).toHaveBeenCalledTimes(writes);
  });
  it('keeps the original research session and schedule intact across repeated practices', async () => {
    store({ ...ready(), ai: 'completed', post: 80 });
    const path = 'simulationAttempts/respondent/attempts/';
    const original = {
      scenarioId: 'sinta',
      requestCount: 8,
      messages: [{ role: 'user', text: 'Awal.' }],
      feedback: { summary: 'Awal.', strengths: [], improvements: [] },
    };
    mocks.documents.set(path + 'current', original);
    const progress = mocks.documents.get('progress/respondent')!;
    progress.simulationCompletedAt = Timestamp.now();
    progress.posttestAvailableAt = Timestamp.now();
    const initial = (await getLearning(respondent)).learning;
    let now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
    try {
      for (let round = 0; round < 4; round++) {
        const practiceId = 'practice-test-id-' + round;
        for (let turn = 0; turn < 3; turn++) {
          now += 6000;
          const input = {
            action: 'simulationSend',
            practiceId,
            scenario: round % 2,
            turn,
            message: 'Saya mendengarkan.',
            requestId: 'practice-request-' + round + '-' + turn,
          };
          mocks.reply.mockResolvedValueOnce({
            disposition: turn === 2 ? 'reflect' : 'continue',
            text: 'Respons ' + round,
          });
          await executeCommand(respondent, input);
          await executeCommand(respondent, input);
          const { learning } = await getLearning(respondent);
          expect(learning).toMatchObject({
            ai: 'completed',
            practiceId,
            scenario: round % 2,
            schedule: initial.schedule,
            aiDecidedAt: initial.aiDecidedAt,
            post: 0,
          });
          expect(learning.chat).toHaveLength((turn + 1) * 2);
          expect(mocks.reply.mock.calls.at(-1)?.[0].chat).toHaveLength(turn * 2);
        }
        expect(mocks.documents.get(path + 'practice-' + practiceId)).toMatchObject({
          requestCount: 3,
          completedAt: expect.any(Timestamp),
          feedback: { summary: 'Respons ' + round },
        });
      }
      expect(mocks.reply).toHaveBeenCalledTimes(12);
      expect(mocks.documents.get(path + 'current')).toEqual(original);
      expect(persisted()).toEqual(initial);
      expect(mocks.documents.get('progress/respondent')).toMatchObject(progress);
    } finally {
      clock.mockRestore();
    }
  });
  it('keeps the previous practice available after a failed first reply and enforces cooldown across practices', async () => {
    store({ ...ready(), ai: 'completed' });
    const path = 'simulationAttempts/respondent/attempts/';
    mocks.documents.get('progress/respondent')!.ionicPracticeId = 'practice-saved-01';
    mocks.documents.set(path + 'practice-practice-saved-01', {
      scenarioId: 'dimas',
      messages: [
        { role: 'user', text: 'Pesan sebelumnya.' },
        { role: 'model', text: 'Baik, Bu.' },
      ],
    });
    const input = {
      action: 'simulationSend',
      scenario: 0,
      practiceId: 'practice-new-id-01',
      turn: 0,
      requestId: 'practice-request-01',
      message: 'Ibu mendengarkan.',
    };
    mocks.reply.mockRejectedValueOnce(new Error('Provider unavailable'));
    await expect(executeCommand(respondent, input)).rejects.toMatchObject({ status: 503 });
    await expect(executeCommand(respondent, { ...input, practiceId: 'practice-new-id-02' })).rejects.toMatchObject({
      status: 429,
    });
    const { learning } = await getLearning(respondent);
    expect(learning).toMatchObject({ practiceId: 'practice-saved-01', scenario: 1 });
    expect(learning.chat).toHaveLength(2);
    expect(mocks.reply).toHaveBeenCalledTimes(1);
  });
  it.each(['pending', 'skipped'] as const)('does not start practice before completion when %s', async (ai) => {
    store({ ...ready(), ai });
    await expect(
      executeCommand(respondent, {
        action: 'simulationSend',
        scenario: 0,
        practiceId: 'practice-test-id-1',
        turn: 0,
        requestId: 'practice-request-1',
        message: 'Saya mendengarkan.',
      }),
    ).rejects.toMatchObject({ status: 409 });
    expect(mocks.reply).not.toHaveBeenCalled();
  });
  it('replays AI requests once and releases the lease after provider failure', async () => {
    store({ ...ready(), ai: 'pending' });
    const input = {
      action: 'simulationSend',
      scenario: 0,
      message: 'Saya mendengarkan.',
      requestId: 'request-1234567890',
      turn: 0,
    };
    mocks.reply.mockResolvedValue({ disposition: 'continue', text: 'Terima kasih.' });
    await executeCommand(respondent, input);
    await executeCommand(respondent, input);
    expect(mocks.reply).toHaveBeenCalledTimes(1);
    expect(persisted().chat).toHaveLength(2);
    await expect(executeCommand(respondent, { ...input, message: 'berbeda' })).rejects.toMatchObject({ status: 409 });
    store({ ...ready(), ai: 'pending' });
    mocks.reply.mockRejectedValue(new Error('Provider unavailable'));
    await expect(executeCommand(respondent, input)).rejects.toMatchObject({ status: 503 });
    expect(mocks.documents.get('simulationAttempts/respondent/attempts/current')!.busyUntil).toBeNull();
    expect(persisted().chat).toEqual([]);
    expect(persisted().scenario).toBeNull();
    expect(mocks.documents.get('progress/respondent')!.simulationDecision).toBe('not_decided');
  });
  it('allows a different scenario after rejection and locks it only when the first pair is stored', async () => {
    store({ ...ready(), ai: 'pending' });
    const path = 'simulationAttempts/respondent/attempts/current';
    const input = {
      action: 'simulationSend',
      scenario: 0,
      message: 'Resep kue?',
      requestId: 'request-rejected-1',
      turn: 0,
    };
    mocks.reply.mockResolvedValueOnce({ disposition: 'redirect', text: 'Di luar skenario.' });
    await expect(executeCommand(respondent, input)).rejects.toMatchObject({ status: 422 });
    expect(mocks.documents.get(path)).not.toHaveProperty('messages');
    expect(persisted().scenario).toBeNull();
    expect(mocks.documents.get('progress/respondent')!.simulationDecision).toBe('not_decided');
    // Reproduce an older reservation containing only the opening.
    Object.assign(mocks.documents.get(path)!, {
      scenarioId: 'sinta',
      messages: [{ role: 'model', text: simulationScenarios[0].opening }],
      ionicLastAttemptAt: Timestamp.fromMillis(Date.now() - 6000),
    });
    mocks.reply.mockResolvedValueOnce({ disposition: 'continue', text: 'Di dekat Ibu.' });
    const retry = { ...input, scenario: 1, requestId: 'request-accepted-2', message: 'Mau duduk di mana?' };
    await executeCommand(respondent, retry);
    expect(mocks.documents.get(path)).toMatchObject({
      scenarioId: 'dimas',
      requestCount: 2,
      messages: [
        { role: 'model', text: simulationScenarios[1].opening },
        { role: 'user', text: retry.message },
        { role: 'model', text: 'Di dekat Ibu.' },
      ],
    });
    expect(mocks.documents.get('progress/respondent')!.simulationDecision).toBe('participating');
    await expect(executeCommand(respondent, { ...input, turn: 1 })).rejects.toMatchObject({ status: 409 });
    expect(mocks.reply).toHaveBeenCalledTimes(2);
  });
  it('redirects out-of-scope and privacy-sensitive simulation inputs without saving them', async () => {
    store({ ...ready(), ai: 'pending' });
    mocks.writes.mockClear();
    mocks.reply.mockResolvedValue({ disposition: 'redirect', text: 'Model text is ignored.' });
    const request = {
      action: 'simulationSend',
      scenario: 0,
      message: 'Tolong tulis program untuk saya.',
      requestId: 'request-out-of-scope-1',
      turn: 0,
    };
    await expect(executeCommand(respondent, request)).rejects.toMatchObject({ status: 422 });
    expect(persisted().chat).toEqual([]);
    expect(mocks.documents.get('simulationAttempts/respondent/attempts/current')!.ionicTurnReceipts).toBeUndefined();
    expect(mocks.documents.get('simulationAttempts/respondent/attempts/current')!.busyUntil).toBeNull();

    mocks.writes.mockClear();
    mocks.reply.mockClear();
    await expect(
      executeCommand(respondent, {
        ...request,
        message: 'Kasus nyata, murid saya bernama Sari perlu bantuan.',
        requestId: 'request-private-case-1',
      }),
    ).rejects.toMatchObject({ status: 422 });
    expect(mocks.reply).not.toHaveBeenCalled();
    expect(mocks.writes).not.toHaveBeenCalled();
    expect(persisted().chat).toEqual([]);
  });
});
