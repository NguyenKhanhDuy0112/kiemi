// @vitest-environment happy-dom
import { TestCaseSchema } from '@kiemi/schema';
import { createI18n } from '@renderer/i18n';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CalcLine } from './calc';
import { CalcBuilder } from './calc-builder';

vi.mock('@renderer/lib/trpc', () => ({
  trpc: {
    projects: {
      get: {
        queryOptions: () => ({ queryKey: ['p'], queryFn: async () => ({ formulas: {} }) }),
        queryKey: () => ['p'],
      },
    },
  },
  trpcClient: {
    formulas: { explain: { mutate: async () => ({ ok: true, value: '42', steps: [] }) } },
  },
}));

afterEach(cleanup);

const doc = TestCaseSchema.parse({
  schemaVersion: 2,
  id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f25',
  name: 't',
  steps: [{ id: 's1', action: 'extract', params: { into: 'tamTinh', from: 'url' } }],
});

function Harness({ expected }: { expected: (value: string | undefined) => void }) {
  const [lines, setLines] = useState<CalcLine[]>([
    { op: 'start', term: { kind: 'number', text: '' } },
  ]);
  return (
    <CalcBuilder
      doc={doc}
      environment={{}}
      lines={lines}
      onChange={(next, value) => {
        setLines(next);
        expected(value);
      }}
    />
  );
}

describe('building the expected value [K-07]', () => {
  it('writes the formula from picked lines, with no syntax to type', async () => {
    const expected = vi.fn();
    render(
      <I18nextProvider i18n={createI18n()}>
        <QueryClientProvider client={new QueryClient()}>
          <Harness expected={expected} />
        </QueryClientProvider>
      </I18nextProvider>,
    );
    fireEvent.change(screen.getByRole('combobox', { name: '1. Bắt đầu từ' }), {
      target: { value: 'name:tamTinh' },
    });
    expect(expected).toHaveBeenLastCalledWith('{{tamTinh}}');
    fireEvent.change(screen.getByRole('combobox', { name: 'Thêm phép tính' }), {
      target: { value: 'addPercent' },
    });
    expect(expected).toHaveBeenLastCalledWith(undefined);
    fireEvent.change(screen.getByRole('textbox', { name: '2. Cộng %: Số gõ tay' }), {
      target: { value: '8' },
    });
    expect(expected).toHaveBeenLastCalledWith('{{tamTinh * (1 + 8 / 100)}}');
    expect((await screen.findAllByTestId('calc-value'))[0]?.textContent).toBe('= 42');
    fireEvent.click(screen.getByRole('button', { name: 'Xem dạng công thức' }));
    expect(screen.getByText('tamTinh * (1 + 8 / 100)')).toBeTruthy();
  });
});
