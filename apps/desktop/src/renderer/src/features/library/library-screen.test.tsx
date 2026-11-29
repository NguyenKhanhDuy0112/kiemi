// @vitest-environment happy-dom
import { createI18n } from '@renderer/i18n';
import { cleanup, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LibraryScreen } from './library-screen';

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
});
