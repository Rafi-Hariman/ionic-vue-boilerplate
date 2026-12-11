import { describe, expect, it } from 'vitest';

import { learningService } from '@/services/learning';

describe('presentation learning sessions', () => {
  it('isolates users and prevents scheduling before media and AI choice are complete', () => {
    const user = { id: 'v3-unit-a', name: 'A', email: 'a@example.test' };
    const first = learningService.load(user);
    learningService.load({ id: 'v3-unit-b', name: 'B', email: 'b@example.test' });
    expect(() => learningService.schedule(user.id, '2027-01-18T09:00:00+07:00')).toThrow();
    first.pre = 0;
    first.media = { module: true, video: true, poster: true };
    learningService.save(user.id, first);
    expect(() => learningService.schedule(user.id, '2027-01-18T09:00:00+07:00')).toThrow();
    first.ai = 'skipped';
    learningService.save(user.id, first);
    learningService.schedule(user.id, '2027-01-18T09:00:00+07:00');
    expect(learningService.load(user).schedule).toBe('2027-01-18T09:00:00+07:00');
    expect(learningService.list().find((p) => p.id === 'v3-unit-b')?.learning.pre).toBeNull();
    first.pre = 99;
    expect(learningService.load(user).pre).toBe(0);
  });
});
