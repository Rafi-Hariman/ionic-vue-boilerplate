import { describe, expect, it } from 'vitest';

import { isNavigationActive, navigation } from '@/config/navigation';

describe('shared navigation configuration', () => {
  it('matches child routes without activating similarly named paths', () => {
    const material = navigation.respondent.find((item) => item.id === 'materials')!;
    expect(isNavigationActive('/app/materials', material)).toBe(true);
    expect(isNavigationActive('/app/materials/material-1', material)).toBe(true);
    expect(isNavigationActive('/app/materials-other', material)).toBe(false);
    expect(isNavigationActive('/app/surveys', material)).toBe(false);
  });
  it('has five respondent tabs and three admin tabs with distinct icons', () => {
    for (const items of Object.values(navigation)) {
      const count = items === navigation.respondent ? 5 : 3;
      expect(items).toHaveLength(count);
      expect(new Set(items.map((item) => item.path)).size).toBe(count);
      for (const item of items) {
        expect(item.icon).toBeTruthy();
        expect(item.outlineIcon).toBeTruthy();
        expect(item.icon).not.toBe(item.outlineIcon);
      }
    }
    expect(navigation.admin.map((item) => item.label)).toEqual(['Dashboard', 'Hasil', 'Pengaturan']);
  });
});
