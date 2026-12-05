import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { adminService } from '@/services/admin';
import { authService } from '@/services/auth';
import { materialsService } from '@/services/materials';
import { demoSurveys } from '@/services/mock/seed';
import { storageService } from '@/services/storage';
import { surveysService } from '@/services/surveys';
import type { Survey } from '@/types';

const userId = 'respondent-1';
const answersFor = (survey: Survey): Record<string, string> =>
  Object.fromEntries(survey.questions.map((question) => [question.id, question.options[0]!.id]));
const pretest = demoSurveys[0]!;
const posttest = demoSurveys[1]!;

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function settle<T>(promise: Promise<T>): Promise<T> {
  // Attach a rejection handler before advancing fake timers.
  const result = promise.then(
    (value) => ({ value }),
    (error: unknown) => ({ error }),
  );
  await vi.runAllTimersAsync();
  const outcome = await result;
  if ('error' in outcome) throw outcome.error;
  return outcome.value;
}

describe('mock auth and storage', () => {
  it('restores both roles with the correct persistence and stores no session password', async () => {
    await settle(authService.login({ email: ' RESPONDEN@DEMO.TEST ', password: 'demo12345', remember: true }));
    expect(storageService.read('session')).toEqual({ userId });
    expect(storageService.read('session', 'session')).toBeNull();
    expect((await settle(authService.restoreSession()))?.role).toBe('respondent');
    await settle(authService.login({ email: 'admin@demo.test', password: 'demo12345', remember: false }));
    expect(storageService.read('session')).toBeNull();
    expect(storageService.read('session', 'session')).toEqual({ userId: 'admin-1' });
    expect((await settle(authService.restoreSession()))?.role).toBe('admin');
    await expect(
      settle(authService.login({ email: 'admin@demo.test', password: 'wrong', remember: true })),
    ).rejects.toThrow('incorrect');
  });
  it('registers a respondent, rejects duplicate registration, and can log in after reload', async () => {
    const input = { name: 'Contoh', email: 'new@demo.test', password: 'newpassword', confirmation: 'newpassword' };
    const user = await settle(authService.register(input));
    expect(user).toMatchObject({ role: 'respondent', consentAt: null });
    expect(JSON.stringify(storageService.read('mock-db'))).not.toContain('newpassword');
    await expect(settle(authService.register(input))).rejects.toThrow('already');
    await expect(settle(authService.login({ ...input, remember: false }))).resolves.toMatchObject({ id: user.id });
    expect((await settle(authService.restoreSession()))?.id).toBe(user.id);
  });
  it('returns the same reset message for existing and absent accounts', async () => {
    expect(await settle(authService.requestPasswordReset('admin@demo.test'))).toBe(
      await settle(authService.requestPasswordReset('absent@demo.test')),
    );
    await expect(settle(authService.requestPasswordReset('bad'))).rejects.toThrow();
  });
  it('reports storage failures and corrupt data instead of silently resetting progress', () => {
    localStorage.setItem('sehat-bersama:bad', '{');
    expect(() => storageService.read('bad')).toThrow('Penyimpanan');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(() => storageService.write('test', {})).toThrow('Penyimpanan');
  });
  it('rejects malformed database records and malformed sessions', async () => {
    storageService.write('mock-db', {
      version: 1,
      users: [{}],
      credentials: [],
      materials: [],
      surveys: [],
      submissions: [],
      progress: [],
    });
    await expect(settle(materialsService.list())).rejects.toThrow('Data mock');
    storageService.write('session', { password: 'invalid' });
    await expect(settle(authService.restoreSession())).rejects.toThrow('Sesi');
  });
});

describe('research flow', () => {
  it('preserves a saved draft if persisting the submission fails', async () => {
    const draft = { answers: { [pretest.questions[0]!.id]: 'true' }, questionIndex: 1 };
    await settle(surveysService.saveDraft(userId, pretest.id, draft));
    const originalWrite = storageService.write.bind(storageService);
    vi.spyOn(storageService, 'write').mockImplementation((key, value, scope) => {
      if (key === 'mock-db') throw new Error('Storage full');
      originalWrite(key, value, scope);
    });
    await expect(settle(surveysService.submit(userId, pretest.id, answersFor(pretest)))).rejects.toThrow(
      'Storage full',
    );
    expect(await settle(surveysService.loadDraft(userId, pretest.id))).toEqual(draft);
    expect(await settle(surveysService.submissions(userId))).toEqual([]);
  });
  it('enforces stage locks, completes materials idempotently, and persists submissions', async () => {
    expect((await settle(surveysService.list(userId))).map((item) => item.status)).toEqual(['not-started', 'locked']);
    await expect(settle(materialsService.get(userId, 'material-1'))).rejects.toThrow('pre-test');
    await expect(settle(materialsService.complete(userId, 'material-1'))).rejects.toThrow('pre-test');
    await expect(settle(surveysService.get(userId, posttest.id))).rejects.toThrow('terlebih dahulu');
    await expect(settle(surveysService.submit(userId, posttest.id, answersFor(posttest)))).rejects.toThrow('terkunci');
    await settle(surveysService.submit(userId, pretest.id, answersFor(pretest)));
    for (const material of await settle(materialsService.list())) {
      await settle(materialsService.complete(userId, material.id));
    }
    await settle(materialsService.complete(userId, 'material-1'));
    expect(await settle(materialsService.progress(userId))).toHaveLength(4);
    await expect(settle(surveysService.get(userId, posttest.id))).resolves.toMatchObject({ id: posttest.id });
    await settle(surveysService.submit(userId, posttest.id, answersFor(posttest)));
    expect(await settle(surveysService.submissions(userId))).toHaveLength(2);
    expect(await settle(surveysService.submissions('respondent-2'))).toHaveLength(0);
  });
  it('accepts only one concurrent submission and rejects incomplete answers', async () => {
    await expect(settle(surveysService.submit(userId, pretest.id, {}))).rejects.toThrow('wajib');
    const answers = answersFor(pretest);
    const concurrent = Promise.allSettled([
      surveysService.submit(userId, pretest.id, answers),
      surveysService.submit(userId, pretest.id, answers),
    ]);
    answers[pretest.questions[0]!.id] = 'mutated-after-submit';
    const outcomes = await settle(concurrent);
    expect(outcomes.filter((outcome) => outcome.status === 'fulfilled')).toHaveLength(1);
    expect(outcomes.filter((outcome) => outcome.status === 'rejected')).toHaveLength(1);
    expect(await settle(surveysService.submissions(userId))).toHaveLength(1);
  });
  it('isolates drafts, restores them, deletes after submission and clears on logout', async () => {
    const draft = { answers: { [pretest.questions[0]!.id]: 'true' }, questionIndex: 1 };
    await settle(surveysService.saveDraft(userId, pretest.id, draft));
    expect(await settle(surveysService.loadDraft(userId, pretest.id))).toEqual(draft);
    expect(await settle(surveysService.loadDraft('respondent-2', pretest.id))).toBeNull();
    expect((await settle(surveysService.list(userId)))[0]?.status).toBe('draft');
    await settle(surveysService.submit(userId, pretest.id, answersFor(pretest)));
    expect(storageService.read(`draft:${userId}:${pretest.id}`)).toBeNull();
    await expect(settle(surveysService.saveDraft(userId, pretest.id, draft))).rejects.toThrow('sudah dikirim');
    await settle(surveysService.saveDraft('respondent-2', pretest.id, draft));
    await authService.logout();
    expect(storageService.read(`draft:respondent-2:${pretest.id}`)).toBeNull();
    expect(await settle(surveysService.submissions(userId))).toHaveLength(1);
  });
  it('rejects drafts with unknown options or out-of-bounds position', async () => {
    await expect(
      settle(surveysService.saveDraft(userId, pretest.id, { answers: {}, questionIndex: 99 })),
    ).rejects.toThrow('Draft');
    await expect(
      settle(surveysService.saveDraft(userId, pretest.id, { answers: { missing: 'true' }, questionIndex: 0 })),
    ).rejects.toThrow('draft');
  });
});

describe('admin mock', () => {
  it('requires admin and protects questions with submitted answers', async () => {
    await expect(settle(adminService.results())).rejects.toThrow('admin');
    await settle(surveysService.submit(userId, pretest.id, answersFor(pretest)));
    await settle(authService.login({ email: 'admin@demo.test', password: 'demo12345', remember: false }));
    expect(await settle(adminService.overview())).toEqual({
      respondents: 8,
      completedPretest: 1,
      completedPosttest: 0,
    });
    await expect(settle(adminService.saveSurvey({ ...pretest, title: 'Changed' }))).rejects.toThrow('jawaban');
    await expect(settle(adminService.deleteSurvey(pretest.id))).rejects.toThrow('jawaban');
    const content = await settle(adminService.content());
    expect(content.lockedSurveyIds).toEqual([pretest.id]);
    const material = { ...content.materials[0]!, id: 'new-material', title: 'Contoh baru' };
    await settle(adminService.saveMaterial(material));
    expect(await settle(materialsService.list())).toHaveLength(5);
    await settle(adminService.deleteMaterial(material.id));
    expect(await settle(materialsService.list())).toHaveLength(4);
  });
});
