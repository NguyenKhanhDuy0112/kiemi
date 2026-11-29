import { describe, expect, it } from 'vitest';
import { passedGroups } from './passed-groups';

describe('passedGroups', () => {
  const rows = ['p', 'p', 'p', 'p', 'p', 'f', 'p', 'p', 'x', 'p', 'p', 'p'];
  const foldable = (i: number) => rows[i] === 'p';
  it('folds runs of three or more', () => {
    expect(passedGroups(rows.length, foldable)).toEqual([
      { start: 0, end: 4 },
      { start: 9, end: 11 },
    ]);
  });
  it('keeps short runs and empty lists as they are', () => {
    expect(passedGroups(2, () => true)).toEqual([]);
    expect(passedGroups(0, () => true)).toEqual([]);
  });
});
