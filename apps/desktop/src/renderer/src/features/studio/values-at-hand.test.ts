import { TestCaseSchema } from '@kiemi/schema';
import { describe, expect, it } from 'vitest';
import { valuesAtHand } from './values-at-hand';

describe('values to try a formula with [P-11]', () => {
  it('lets the nearest level win', () => {
    const doc = TestCaseSchema.parse({
      schemaVersion: 2,
      id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f43',
      name: 'T',
      variables: { phi: '2', giam: '3' },
      dataset: { source: 'table', columns: ['giam'], rows: [{ giam: '4' }, { giam: '5' }] },
    });
    expect(valuesAtHand(doc, { phi: '1', thue: '8' })).toEqual({ phi: '2', thue: '8', giam: '4' });
  });
});
