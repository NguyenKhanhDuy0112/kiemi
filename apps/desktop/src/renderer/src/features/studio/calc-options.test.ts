import { VariableStore } from '@kiemi/engine';
import { TestCaseSchema } from '@kiemi/schema';
import { describe, expect, it } from 'vitest';
import { calcSources, newLine, trialOf } from './calc-options';

const doc = TestCaseSchema.parse({
  schemaVersion: 2,
  id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f24',
  name: 't',
  variables: { phi: '30000' },
  steps: [
    { id: 's1', action: 'extractTable', params: { into: 'gio', target: { css: 't' } } },
    { id: 's2', action: 'extract', params: { into: 'tong', from: 'url' } },
  ],
});
const recorded = { gio: [{ 'Đơn giá': '1.000', text: 'a', cells: [] }], tong: '129.000' };

describe('what a calculation is made of [K-07]', () => {
  it('offers saved values, and the columns of saved tables', () => {
    expect(calcSources(doc, { vat: '8' }, recorded)).toEqual({
      names: ['tong', 'phi', 'env.vat'],
      tables: [{ name: 'gio', columns: ['Đơn giá'] }],
    });
  });

  it('tries each line with the values just read, keeping text as text', () => {
    const { expressions, values } = trialOf(
      [
        { op: 'start', term: { kind: 'name', name: 'tong' } },
        { op: 'addPercent', term: { kind: 'name', name: 'env.vat' } },
      ],
      doc,
      { vat: '10' },
      recorded,
    );
    const store = new VariableStore();
    for (const [k, v] of Object.entries(values)) store.set(k, JSON.parse(v));
    expect(store.evaluate('tong')).toBe('129.000');
    expect(store.evaluate(expressions[1] ?? '')).toBeCloseTo(141_900);
  });

  it('compares a new fee line with the line above it', () => {
    expect(newLine('addUnless', 3)).toMatchObject({ compare: 2 });
    expect(newLine('round', 1)).toEqual({ op: 'round', digits: 0 });
  });
});
