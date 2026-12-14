import { beforeEach, describe, expect, it, vi } from 'vitest';

import { participantService } from '@/services/admin/participants';
import { cloudAssessmentService } from '@/services/assessments/cloud';
import { requireDemoService } from '@/services/core/demo';
import { cloudLearningService } from '@/services/learning/cloud';
import { cloudSimulationService } from '@/services/simulation/cloud';

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  auth: { currentUser: { uid: 'admin' } as { uid: string } | null },
}));
vi.mock('@/services/firebase', () => ({ firebaseAuth: () => mocks.auth }));
vi.mock('@/services/core/client', () => ({ apiClient: mocks }));
vi.mock('@/config/runtime', () => ({ runtimeConfig: { cloud: true } }));
beforeEach(() => {
  vi.resetAllMocks();
  mocks.auth.currentUser = { uid: 'admin' };
});
describe('cloud domain services', () => {
  it('fetches every page and rejects cursor loops without returning partial data', async () => {
    const page = { people: [], serverNow: '2026-12-13T00:00:00Z', posttestSettings: { immediate: true, revision: 0 }, scheduleEditsAllowed: false };
    mocks.get
      .mockResolvedValueOnce({ ...page, people: [{ id: 'a' }], cursor: 'a' })
      .mockResolvedValueOnce({ ...page, people: [{ id: 'b' }], cursor: null });
    expect((await participantService.listAll()).people.map((p) => p.id)).toEqual(['a', 'b']);
    expect(mocks.get.mock.calls[1]![1]).toMatchObject({ query: { cursor: 'a' } });
    mocks.get.mockResolvedValue({ ...page, cursor: 'same' });
    await expect(participantService.listAll()).rejects.toMatchObject({ code: 'INVALID_CURSOR' });
    mocks.get.mockRejectedValue(new Error('offline'));
    await expect(participantService.listAll()).rejects.toThrow('offline');
  });
  it('maps domain operations to real GET, POST and PUT resources', async () => {
    await cloudLearningService.load();
    await cloudAssessmentService.start('pretest');
    await cloudAssessmentService.saveAnswer('pretest', 0, 1);
    await cloudAssessmentService.submit('pretest');
    await cloudLearningService.complete('video');
    await cloudSimulationService.skip();
    await participantService.setSchedule({ uid: 'u', value: 'date', expectedSchedule: '' });
    expect(mocks.get).toHaveBeenCalledWith('learning', undefined);
    expect(mocks.post.mock.calls.map((c) => c[0])).toEqual(['assessments/start', 'assessments/submissions']);
    expect(mocks.put.mock.calls.map((c) => c[0])).toEqual([
      'assessments/answers',
      'learning/media',
      'simulation/decision',
      'admin/schedule',
    ]);
    expect(() => requireDemoService()).toThrowError(expect.objectContaining({ code: 'DEMO_ONLY' }));
  });
  it('rejects pagination if the session changes between pages', async () => {
    mocks.get.mockImplementationOnce(async () => {
      mocks.auth.currentUser = { uid: 'other-admin' };
      return { people: [], cursor: 'a', serverNow: '', posttestSettings: { immediate: true, revision: 0 }, scheduleEditsAllowed: false };
    });
    await expect(participantService.listAll()).rejects.toMatchObject({ code: 'SESSION_CHANGED' });
    expect(mocks.get).toHaveBeenCalledTimes(1);
  });
});
