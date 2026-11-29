// @vitest-environment happy-dom

import { createI18n } from '@renderer/i18n';
import type { ActionInfo } from '@renderer/lib/actions';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VariableSourcesContext } from '../editor/variable-input';
import { CheckForm } from './check-form';
import { observedValue, splitCheckSchema } from './check-types';
import { variableChoices } from './expectation-field';

vi.mock('@renderer/lib/trpc', () => ({ trpc: {}, trpcClient: {} }));

const info = {
  type: 'assertNumber',
  group: 'assert',
  rawParams: [],
  schema: {
    type: 'object',
    properties: {
      op: { type: 'string', enum: ['eq', 'ne'] },
      value: {},
      tolerance: {},
    },
    required: ['value'],
  },
} as unknown as ActionInfo;
const sources = {
  environment: ['vat'],
  test: [],
  data: ['tong'],
  secret: ['pin'],
  saved: ['gia'],
};

afterEach(cleanup);

describe('expected value of a check [K-07]', () => {
  it('gets plain boxes instead of JSON ones, also for a numeric value', () => {
    expect(splitCheckSchema(info).plain).toEqual([
      { name: 'value', expected: true },
      { name: 'tolerance', expected: false },
    ]);
    const count = {
      schema: { properties: { value: { type: 'integer' }, op: { type: 'string' } } },
    } as unknown as ActionInfo;
    expect(splitCheckSchema(count).plain).toEqual([{ name: 'value', expected: true }]);
  });

  it('leaves out the params it is told to', () => {
    expect(splitCheckSchema(info, new Set(['tolerance'])).plain.map((x) => x.name)).toEqual([
      'value',
    ]);
  });

  it('offers variables, secrets and data columns by their template names', () => {
    const choices = variableChoices(sources);
    expect(choices.variables.flatMap((g) => g.names)).toEqual(['gia', 'env.vat', 'secret.pin']);
    expect(choices.columns).toEqual(['row.tong']);
  });

  it('takes the value the page shows', () => {
    const picked = { locator: { strategies: [] }, seen: { text: '333.124 ₫' } } as never;
    expect(observedValue('assertCount', picked)).toBeUndefined();
    const onChange = vi.fn();
    render(
      <I18nextProvider i18n={createI18n()}>
        <VariableSourcesContext.Provider value={sources}>
          <CheckForm
            info={info}
            params={{}}
            elements={{}}
            observed={observedValue('assertNumber', picked)}
            onChange={onChange}
          />
        </VariableSourcesContext.Provider>
      </I18nextProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Giá trị đang thấy' }));
    expect(onChange).toHaveBeenLastCalledWith({ value: '333.124 ₫' });
  });
});
