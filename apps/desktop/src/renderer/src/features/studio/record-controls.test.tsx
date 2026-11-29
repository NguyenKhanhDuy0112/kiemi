// @vitest-environment happy-dom
import { createI18n } from '@renderer/i18n';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PendingStep } from '../../components/pending-step';
import { useRecordStore } from '../record/record-store';
import { RecordControls } from './record-controls';

vi.mock('@renderer/lib/trpc', () => ({ trpc: {}, trpcClient: {} }));

afterEach(cleanup);

const show = (node: React.ReactNode) =>
  render(<I18nextProvider i18n={createI18n()}>{node}</I18nextProvider>);

describe('record controls [K-06]', () => {
  it('waits for the browser before it can be paused', () => {
    useRecordStore.setState({ state: 'starting', paused: false, download: null });
    show(<RecordControls />);
    expect(screen.getByTestId('record-status').textContent).toContain('Đang mở trình duyệt');
    expect(screen.getByRole('button', { name: 'Tạm dừng' }).hasAttribute('disabled')).toBe(true);
  });

  it('pauses, resumes and stops', () => {
    const setPaused = vi.fn(async () => {});
    const stop = vi.fn(async () => {});
    useRecordStore.setState({ state: 'recording', paused: false, setPaused, stop });
    show(<RecordControls />);
    expect(screen.getByTestId('record-status').textContent).toContain('Đang ghi');
    fireEvent.click(screen.getByRole('button', { name: 'Tạm dừng' }));
    expect(setPaused).toHaveBeenLastCalledWith(true);
    cleanup();
    useRecordStore.setState({ paused: true });
    show(<RecordControls />);
    expect(screen.getByTestId('record-status').textContent).toContain('Đã tạm dừng');
    fireEvent.click(screen.getByRole('button', { name: 'Ghi tiếp' }));
    expect(setPaused).toHaveBeenLastCalledWith(false);
    fireEvent.click(screen.getByRole('button', { name: 'Dừng ghi' }));
    expect(stop).toHaveBeenCalled();
  });

  it('says that nothing is recorded while paused instead of waiting', () => {
    show(<PendingStep paused />);
    expect(screen.getByTestId('paused-step').textContent).toContain('không được ghi');
    expect(screen.queryByTestId('pending-step')).toBeNull();
  });
});
