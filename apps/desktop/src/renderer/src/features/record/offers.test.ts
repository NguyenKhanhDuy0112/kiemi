import type { StepChange } from '@kiemi/recorder';
import { type Step, TestCaseSchema } from '@kiemi/schema';
import { describe, expect, it } from 'vitest';
import { addOffers, dropOffered, keepOffered, MAX_OFFERS, type Offer } from './offers';

const click: Step = {
  id: 'r1',
  action: 'click',
  params: {},
  session: 'admin',
  enabled: true,
  mode: 'hard',
};
const locator = { strategies: [{ kind: 'css' as const, value: 'td' }] };
const change = (id: string): StepChange => ({
  type: 'add',
  index: 0,
  step: { ...click, id },
  related: {
    key: 'Áo thun',
    values: [
      { label: 'Đơn giá', text: '129.000 ₫', locator },
      { label: '', text: '2', locator },
    ],
  },
});
const doc = TestCaseSchema.parse({
  schemaVersion: 2,
  id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f23',
  name: 't',
  sessions: ['default', 'admin'],
  variables: { donGia: '1' },
  steps: [click],
});

describe('values offered around an action [K-07]', () => {
  it('names them after their headings without reusing a name', () => {
    const offers = addOffers([], [change('r1'), change('r2')], doc);
    expect(offers.map((o) => o.values.map((v) => v.name))).toEqual([
      ['donGia2', 'giaTri'],
      ['donGia3', 'giaTri2'],
    ]);
    // The click became part of a double click: its offer goes too.
    expect(
      addOffers(offers, [{ type: 'remove', index: 0, step: click }], doc).map((o) => o.stepId),
    ).toEqual(['r2']);
  });

  it('keeps only the latest actions and forgets what the tester drops', () => {
    let offers: Offer[] = [];
    for (let i = 0; i < MAX_OFFERS + 3; i++) offers = addOffers(offers, [change(`r${i}`)], doc);
    expect(offers).toHaveLength(MAX_OFFERS);
    const one = dropOffered(offers.slice(0, 1), offers[0]?.stepId ?? '', 0);
    expect(one[0]?.values).toHaveLength(1);
    expect(dropOffered(one, one[0]?.stepId ?? '', 0)).toEqual([]);
  });

  it('saves a kept value just before its action, in the same session', () => {
    const value = addOffers([], [change('r1')], doc)[0]?.values[0];
    if (!value) throw new Error('no value');
    const next = keepOffered(doc, 'r1', value, 'giaAo');
    expect(next?.steps.map((s) => s.action)).toEqual(['extract', 'click']);
    expect(next?.steps[0]).toMatchObject({
      session: 'admin',
      params: { from: 'text', into: 'giaAo' },
    });
    expect(keepOffered(doc, 'gone', value, 'x')).toBeUndefined();
  });
});
