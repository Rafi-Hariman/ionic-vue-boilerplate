import { describe, expect, it } from 'vitest';

import { parseFlipbookProgress } from '@/services/flipbook';
import { applyLearningAction, freshLearning } from '../../shared/learning';

describe('flipbook progress boundary', () => {
  it('rejects invalid pages and mission IDs from iframe messages', () => {
    for (const value of [
      null,
      {},
      { page: 0, total: 17, visited: [], missions: [] },
      { page: 1, total: 17, visited: [18], missions: [] },
      { page: 1, total: 17, visited: [1], missions: [6] },
    ]) {
      expect(parseFlipbookProgress(value)).toBeNull();
    }
    expect(parseFlipbookProgress({ page: 2, total: 17, visited: [1, 2, 2], missions: [1, 1] })).toEqual({
      page: 2,
      total: 17,
      visited: [1, 2],
      missions: [1],
    });
  });
  it('isolates accounts and logs changes once without sharing mutable data', () => {
    const progress = { page: 4, total: 17, visited: [1, 4], missions: [1] };
    const accountA = { ...freshLearning(), pre: 0 };
    const accountB = freshLearning();
    const first = applyLearningAction(accountA, { action: 'flipbook', progress }, 1000, 17);
    const repeated = applyLearningAction(first, { action: 'flipbook', progress }, 2000, 17);
    progress.missions.push(2);
    first.flipbook!.progress.page = 9;
    expect(repeated.flipbook?.progress.page).toBe(4);
    expect(repeated.flipbook?.progress.missions).toEqual([1]);
    expect(repeated.flipbook?.logs).toHaveLength(2);
    expect(accountA.flipbook).toBeNull();
    expect(accountB.flipbook).toBeNull();
  });
});
