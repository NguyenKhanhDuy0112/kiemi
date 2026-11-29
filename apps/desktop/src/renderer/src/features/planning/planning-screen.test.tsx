// @vitest-environment happy-dom
import { createI18n } from '@renderer/i18n';
import { useAppStore } from '@renderer/lib/store';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PlanningScreen } from './planning-screen';

vi.mock('../plans/plans-screen', () => ({ PlansScreen: () => <div data-testid="plans-tab" /> }));
vi.mock('../manual/manual-screen', () => ({
  ManualScreen: () => <div data-testid="manual-tab" />,
}));
vi.mock('../test-coverage/coverage-screen', () => ({
  CoverageScreen: () => <div data-testid="coverage-tab" />,
}));

afterEach(() => {
  cleanup();
  useAppStore.setState({ planningTab: 'plans' });
});

const renderScreen = () =>
  render(
    <I18nextProvider i18n={createI18n()}>
      <PlanningScreen />
    </I18nextProvider>,
  );

describe('Planning page [U-20]', () => {
  it('opens on Đợt test and switches to the other two tabs', () => {
    renderScreen();
    expect(screen.getByTestId('plans-tab')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Case thủ công' }));
    expect(screen.getByTestId('manual-tab')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Độ phủ' }));
    expect(screen.getByTestId('coverage-tab')).toBeTruthy();
  });

  it('opens on the tab the store asks for', () => {
    useAppStore.getState().openPlanning('coverage');
    renderScreen();
    expect(screen.getByTestId('coverage-tab')).toBeTruthy();
    expect(useAppStore.getState().view).toBe('planning');
  });
});
