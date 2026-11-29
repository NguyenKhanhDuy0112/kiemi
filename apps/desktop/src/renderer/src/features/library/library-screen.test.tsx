// @vitest-environment happy-dom
import { createI18n } from '@renderer/i18n';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LibraryScreen } from './library-screen';

vi.mock('./shared-steps-tab', () => ({
  SharedStepsTab: () => <div data-testid="steps-tab" />,
}));
vi.mock('./popups-tab', () => ({ PopupsTab: () => <div data-testid="popups-tab" /> }));
vi.mock('../forms/forms-screen', () => ({
  FormsScreen: () => <div data-testid="forms-tab" />,
}));
vi.mock('../formulas/formulas-screen', () => ({
  FormulasScreen: () => <div data-testid="formulas-tab" />,
}));
vi.mock('../elements/elements-screen', () => ({
  ElementsScreen: () => <div data-testid="elements-tab" />,
}));

afterEach(cleanup);

describe('Library page [U-20]', () => {
  it('opens on the Elements tab with a titled tab list', () => {
    render(
      <I18nextProvider i18n={createI18n()}>
        <LibraryScreen />
      </I18nextProvider>,
    );
    expect(screen.getByRole('heading', { name: 'Thư viện' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Phần tử' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByTestId('elements-tab')).toBeTruthy();
  });

  it('switches between Formulas and Forms', () => {
    render(
      <I18nextProvider i18n={createI18n()}>
        <LibraryScreen />
      </I18nextProvider>,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Công thức' }));
    expect(screen.getByTestId('formulas-tab')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Biểu mẫu' }));
    expect(screen.getByTestId('forms-tab')).toBeTruthy();
  });

  it('has tabs for shared steps and pop-ups', () => {
    render(
      <I18nextProvider i18n={createI18n()}>
        <LibraryScreen />
      </I18nextProvider>,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Bước chung' }));
    expect(screen.getByTestId('steps-tab')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Popup' }));
    expect(screen.getByTestId('popups-tab')).toBeTruthy();
  });
});
