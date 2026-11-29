import { describe, expect, it } from 'vitest';
import { parseLabels } from './labels';

describe('labels of a test [K-06]', () => {
  it('splits on commas, trims and drops empties', () => {
    expect(parseLabels(' smoke, nghỉ phép ;; ')).toEqual(['smoke', 'nghỉ phép']);
  });

  it('skips labels the test already has, whatever the case, and repeats', () => {
    expect(parseLabels('Smoke, a, A, b', ['smoke'])).toEqual(['a', 'b']);
  });
});
