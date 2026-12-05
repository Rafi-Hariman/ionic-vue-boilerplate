import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { authService } from '@/services/auth';
import { materialsService } from '@/services/materials';
import { demoSurveys, demoUsers } from '@/services/mock/seed';
import { surveysService } from '@/services/surveys';
import { useAuthStore } from '@/stores/auth';
import { useMaterialsStore } from '@/stores/materials';
import { useSurveysStore } from '@/stores/surveys';
import type { Material, Submission } from '@/types';

beforeEach(() => {
  vi.restoreAllMocks();
  setActivePinia(createPinia());
});

describe('Pinia data state', () => {
  it('shares session restoration and clears respondent state on logout', async () => {
    const restore = vi.spyOn(authService, 'restoreSession').mockResolvedValue(demoUsers[0]!);
    vi.spyOn(authService, 'logout').mockResolvedValue();
    const auth = useAuthStore();
    await Promise.all([auth.restore(), auth.restore()]);
    expect(restore).toHaveBeenCalledTimes(1);
    expect(auth.ready).toBe(true);
    const materials = useMaterialsStore();
    materials.progress = [{ userId: 'respondent-1', materialId: 'material-1', completedAt: 'now' }];
    const surveys = useSurveysStore();
    surveys.items = [{ survey: demoSurveys[0]!, status: 'completed' }];
    await auth.logout();
    expect(auth.user).toBeNull();
    expect(materials.progress).toEqual([]);
    expect(surveys.items).toEqual([]);
  });
  it('can retry restoration after failure', async () => {
    vi.spyOn(authService, 'restoreSession').mockRejectedValueOnce(new Error('Storage blocked')).mockResolvedValue(null);
    const auth = useAuthStore();
    await expect(auth.restore()).rejects.toThrow('Storage blocked');
    expect(auth.ready).toBe(false);
    expect(auth.loading).toBe(false);
    await auth.restore();
    expect(auth.ready).toBe(true);
    expect(auth.error).toBe('');
  });
  it('ignores a material response after reset', async () => {
    let resolveList!: (value: Material[]) => void;
    vi.spyOn(materialsService, 'list').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveList = resolve;
        }),
    );
    vi.spyOn(materialsService, 'progress').mockResolvedValue([]);
    const store = useMaterialsStore();
    const pending = store.load('respondent-1');
    store.reset();
    resolveList([{ id: 'old', title: 'Old', body: 'Old', category: 'Old', minutes: 1 }]);
    await pending;
    expect(store.items).toEqual([]);
    expect(store.loading).toBe(false);
  });
  it('coalesces duplicate clicks and clears submission loading on success', async () => {
    let resolveSubmit!: (value: Submission) => void;
    const submit = vi.spyOn(surveysService, 'submit').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSubmit = resolve;
        }),
    );
    const store = useSurveysStore();
    const first = store.submit('respondent-1', 'pretest', {});
    const second = store.submit('respondent-1', 'pretest', {});
    expect(store.submitting).toBe(true);
    expect(submit).toHaveBeenCalledTimes(1);
    resolveSubmit({
      id: 'one',
      userId: 'respondent-1',
      surveyId: 'pretest',
      answers: {},
      score: 0,
      submittedAt: 'now',
    });
    expect(await first).toEqual(await second);
    expect(store.submissions).toHaveLength(1);
    expect(store.submitting).toBe(false);
  });
  it('reports failure and allows submission retry', async () => {
    vi.spyOn(surveysService, 'submit').mockRejectedValueOnce(new Error('Storage full')).mockResolvedValue({
      id: 'retry',
      userId: 'respondent-1',
      surveyId: 'pretest',
      answers: {},
      score: 0,
      submittedAt: 'now',
    });
    const store = useSurveysStore();
    await expect(store.submit('respondent-1', 'pretest', {})).rejects.toThrow('Storage full');
    expect(store.error).toBe('Storage full');
    expect(store.submitting).toBe(false);
    await store.submit('respondent-1', 'pretest', {});
    expect(store.submissions).toHaveLength(1);
  });
});
