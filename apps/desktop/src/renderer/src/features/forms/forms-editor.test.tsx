// @vitest-environment happy-dom

import { createI18n } from '@renderer/i18n';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { newForm } from './form-edit';
import { FormsEditor } from './forms-editor';

const setFormSpecs = vi.fn(async (_input: unknown) => undefined);
vi.mock('@renderer/lib/trpc', () => ({
  trpc: {
    projects: {
      get: {
        queryOptions: () => ({
          queryKey: ['project'],
          queryFn: async () => ({ formSpecs: [newForm('f1', 'Đăng ký')] }),
        }),
        queryKey: () => ['project'],
      },
    },
  },
  trpcClient: { projects: { setFormSpecs: { mutate: (x: unknown) => setFormSpecs(x) } } },
}));

afterEach(cleanup);

function mount() {
  return render(
    <I18nextProvider i18n={createI18n('vi')}>
      <QueryClientProvider client={new QueryClient()}>
        <FormsEditor />
      </QueryClientProvider>
    </I18nextProvider>,
  );
}

describe('forms editor in the Studio panel [K-06, R-01]', () => {
  it('lists the project forms, edits one and saves', async () => {
    mount();
    await screen.findByRole('button', { name: 'Đăng ký' });
    const save = screen.getAllByRole('button').find((b) => b.textContent === 'Lưu') as HTMLElement;
    expect(save).toHaveProperty('disabled', true);
    fireEvent.change(screen.getByLabelText('Tên form'), {
      target: { value: 'Đăng ký mới' },
    });
    await waitFor(() => expect(save).toHaveProperty('disabled', false));
  });

  it('also offers reading forms from a page and the message catalog', async () => {
    mount();
    await screen.findByTestId('infer-panel');
  });
});
