// @vitest-environment happy-dom
import { TestCaseSchema } from '@kiemi/schema';
import { createI18n } from '@renderer/i18n';
import { cleanup, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { initialRun } from '../run/run-state';
import { useRunStore } from '../run/run-store';
import { useEditorStore } from './editor-store';
import { StepTable } from './step-table';

vi.mock('@renderer/lib/trpc', () => ({ trpc: {}, trpcClient: {} }));

const doc = TestCaseSchema.parse({
  schemaVersion: 2,
  id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f41',
  name: 'T',
  steps: [
    { id: 's1', action: 'goto', params: { url: '/' }, note: 'Mở trang chủ' },
    { id: 's2', action: 'click', params: { target: { text: 'Lưu' } } },
  ],
  cleanup: [{ id: 'c1', action: 'goto', params: { url: '/xoa' } }],
});

describe('studio step list [K-06]', () => {
  afterEach(() => {
    cleanup();
    useRunStore.setState({ runs: {}, latestByTest: {} });
  });

  const show = () => {
    useEditorStore.getState().load('t1', doc, 1);
    return render(
      <I18nextProvider i18n={createI18n()}>
        <StepTable sharedNames={new Map()} onChip={() => {}} />
      </I18nextProvider>,
    );
  };

  it('shows notes under the sentence and one heading for the cleanup steps', () => {
    show();
    expect(screen.getByText('Mở trang chủ')).toBeTruthy();
    expect(screen.getAllByText('Dọn dẹp')).toHaveLength(1);
  });

  it('puts the status in the number column, with the time and the error', () => {
    const step = { stepNo: '1', artifacts: [] };
    useRunStore.setState({
      latestByTest: { t1: 'r1' },
      runs: {
        r1: {
          ...initialRun('r1'),
          cases: [
            {
              runCaseId: 'rc',
              testCaseId: 't1',
              testName: 'T',
              status: 'failed',
              stepCount: 2,
              stepsDone: 2,
              artifacts: [],
              steps: {
                s1: { ...step, status: 'passed', durationMs: 420 },
                s2: {
                  ...step,
                  status: 'failed',
                  error: { code: 'ELEMENT_NOT_FOUND', message: 'x' },
                },
              },
            },
          ],
        },
      },
    });
    const { container } = show();
    expect(screen.getByText('0,4 giây')).toBeTruthy();
    expect(container.querySelector('[data-step="s2"] p')?.textContent).toContain('Không tìm thấy');
    expect(container.querySelector('[data-step="s1"] [aria-pressed]')?.textContent).toBe('');
  });
});
