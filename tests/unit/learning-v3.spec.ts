import { describe, expect, it } from 'vitest';

import { assessmentInstrument } from '@/services/assessments';
import { learningService } from '@/services/learning';

describe('presentation learning sessions', () => {
  it('restores the latest demo practice while preserving the original completed record', async () => {
    const user = { id: 'v3-practice', name: 'Peserta', email: 'dewi@example.test' };
    const { learning: original } = await learningService.load(user);
    expect(original.ai).toBe('completed');
    for (const practiceId of ['practice-1', 'practice-2']) {
      for (let turn = 0; turn < 3; turn++) {
        const result = await learningService.sendTurn(
          user.id,
          1,
          'Ibu mendengarkan.',
          'turn-' + turn,
          turn,
          practiceId,
        );
        const { learning } = await learningService.load(user);
        expect(learning).toEqual(result.learning);
        expect(learning).toMatchObject({ practiceId, scenario: 1, post: original.post, ai: 'completed' });
        expect(learning.chat).toHaveLength((turn + 1) * 2);
        expect(!!learning.simulationFeedback).toBe(turn === 2);
      }
    }
    await expect(learningService.sendTurn(user.id, 1, 'Ibu mendengarkan.', 'turn-0', 0, 'practice-1')).rejects.toThrow(
      'Sesi latihan sudah berubah',
    );
    expect((await learningService.list()).people.find((p) => p.id === user.id)?.learning).toEqual(original);
  });

  it('isolates users and prevents scheduling before media and AI choice are complete', async () => {
    const user = { id: 'v3-unit-a', name: 'A', email: 'a@example.test' };
    const first = await learningService.load(user);
    await learningService.load({ id: 'v3-unit-b', name: 'B', email: 'b@example.test' });
    const schedule = '2027-01-18T09:00:00+07:00';
    await expect(learningService.schedule(user.id, schedule, '')).rejects.toThrow();
    // Mutating a returned envelope cannot replace persisted state.
    first.learning.pre = 99;
    expect((await learningService.load(user)).learning.pre).toBeNull();
    for (let index = 0; index < assessmentInstrument.questions.length; index++)
      await learningService.mutate(user.id, {
        action: 'answer',
        type: 'pretest',
        index,
        answer: 0,
        instrumentVersion: assessmentInstrument.version,
      });
    await learningService.mutate(user.id, {
      action: 'submit',
      type: 'pretest',
      instrumentVersion: assessmentInstrument.version,
    });
    await learningService.mutate(user.id, {
      action: 'complete',
      kind: 'module',
      confirmed: true,
      progress: { page: 17, total: 17, visited: [1, 17], missions: [] },
    });
    await learningService.mutate(user.id, { action: 'complete', kind: 'video', confirmed: true });
    await expect(learningService.schedule(user.id, schedule, '')).rejects.toThrow();
    await learningService.mutate(user.id, { action: 'simulationSkip' });
    const decision = (await learningService.load(user)).learning.aiDecidedAt!;
    const mode = (await learningService.list()).posttestSettings;
    const research = await learningService.setPosttestMode({ ...mode, immediate: false });
    const state = (await learningService.load(user)).learning;
    expect(Date.parse(state.schedule) - Date.parse(decision)).toBe(7 * 86400000);
    await learningService.setPosttestMode({ ...research, immediate: true });
    expect((await learningService.list()).people.find((p) => p.id === 'v3-unit-b')?.learning.pre).toBeNull();
  });
});
