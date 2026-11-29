// @vitest-environment happy-dom
import { createI18n } from '@renderer/i18n';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { asNumber, fieldKind, SchemaForm } from './schema-form';
import { VariableSourcesContext } from './variable-input';

vi.mock('@renderer/lib/trpc', () => ({ trpc: {}, trpcClient: {} }));

afterEach(cleanup);

describe('variables in every value field [K-07, P-02]', () => {
  it('keeps what is typed in a number field until it is a number', () => {
    expect(['3', '1.', '-', '{{soLuong}}', ''].map(asNumber)).toEqual([
      3,
      '1.',
      '-',
      '{{soLuong}}',
      undefined,
    ]);
  });

  it('shows any-value params as a plain box with the value picker, not quoted JSON', () => {
    expect(fieldKind('value', {}, [])).toEqual({ kind: 'value' });
    expect(fieldKind('steps', {}, ['steps'])).toEqual({ kind: 'nested' });
    const onChange = vi.fn();
    render(
      <I18nextProvider i18n={createI18n()}>
        <VariableSourcesContext.Provider
          value={{ environment: [], test: [], data: [], secret: [], saved: ['tong'] }}
        >
          <SchemaForm
            schema={{ properties: { value: {}, times: { type: 'integer' } } }}
            rawParams={[]}
            value={{ value: 'Đã lưu', times: '{{tong}}' }}
            elements={{}}
            onChange={onChange}
          />
        </VariableSourcesContext.Provider>
      </I18nextProvider>,
    );
    const boxes = screen.getAllByRole('combobox') as HTMLInputElement[];
    expect(boxes.map((b) => b.value)).toEqual(['Đã lưu', '{{tong}}']);
    fireEvent.change(boxes[0] as HTMLInputElement, { target: { value: 'khác' } });
    expect(onChange).toHaveBeenLastCalledWith({ value: 'khác', times: '{{tong}}' });
    expect(screen.getAllByRole('button', { name: 'Chèn biến hoặc công thức' })).toHaveLength(2);
  });
});
