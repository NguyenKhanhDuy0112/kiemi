// @vitest-environment happy-dom
import { createI18n } from '@renderer/i18n';
import { useAppStore } from '@renderer/lib/store';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ResultsScreen } from './results-screen';

vi.mock('../dashboard/dashboard-screen', () => ({
  DashboardScreen: () => <div data-testid="overview-tab" />,
}));
vi.mock('../history/history-screen', () => ({
  HistoryScreen: () => <div data-testid="history-tab" />,
}));
vi.mock('../history/compare-dialog', () => ({ CompareView: () => <div /> }));
vi.mock('@renderer/lib/trpc', () => ({
  trpc: { runs: { history: { queryOptions: () => ({ queryKey: ['h'], queryFn: () => [] }) } } },
}));

afterEach(() => {
  cleanup();
  useAppStore.setState({ resultsTab: 'overview' });
});

const renderScreen = () =>
  render(
    <I18nextProvider i18n={createI18n()}>
      <ResultsScreen />
    </I18nextProvider>,
  );

describe('Results page [U-20]', () => {
  it('opens on the overview and switches to history', () => {
    renderScreen();
    expect(screen.getByRole('tab', { name: 'Tổng quan' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(screen.getByTestId('overview-tab')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Lịch sử' }));
    expect(screen.getByTestId('history-tab')).toBeTruthy();
  });

  it('opens on the tab the store asks for', () => {
    useAppStore.getState().openResults('history');
    renderScreen();
    expect(screen.getByTestId('history-tab')).toBeTruthy();
    expect(useAppStore.getState().view).toBe('results');
  });

  it('has a compare tab', () => {
    renderScreen();
    expect(screen.getByRole('tab', { name: 'So sánh' })).toBeTruthy();
  });
});
