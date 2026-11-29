import { TestCaseSchema } from '@kiemi/schema';
import { describe, expect, it } from 'vitest';
import { missingValues, runsOn } from './missing-values';

const doc = TestCaseSchema.parse({
  schemaVersion: 2,
  id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f44',
  name: 'T',
  variables: { coSan: '1' },
  environments: { only: ['UAT'] },
  steps: [
    {
      id: 's1',
      action: 'fill',
      params: {
        target: { text: 'A' },
        value: '{{coSan}} {{ma}} {{secret.otp}} {{env.url}} {{today + 3d}} {{row.x}} {{fake.name}}',
      },
    },
    { id: 's2', action: 'extract', params: { target: { text: 'A' }, into: 'gia' } },
    { id: 's3', action: 'fill', params: { target: { text: 'B' }, value: '{{gia}} {{ma}}' } },
    { id: 's4', action: 'fill', params: { value: '{{tat}}' }, enabled: false },
  ],
});

describe('missing values of the picked environment [K-06]', () => {
  it('lists plain references nothing provides, once each', () => {
    expect(missingValues(doc, { secrets: [], environment: [], variables: [] })).toEqual([
      { kind: 'variable', name: 'ma' },
      { kind: 'secret', name: 'otp' },
      { kind: 'env', name: 'url' },
    ]);
    expect(
      missingValues(doc, { secrets: ['otp'], environment: ['url'], variables: ['ma'] }),
    ).toEqual([]);
  });

  it('knows which environments the test is limited to', () => {
    expect(runsOn(doc, 'UAT')).toBe(true);
    expect(runsOn(doc, 'Production')).toBe(false);
    expect(runsOn({ ...doc, environments: undefined }, 'Production')).toBe(true);
  });
});
