// @vitest-environment happy-dom
import { createI18n } from '@renderer/i18n';
import { useAppStore } from '@renderer/lib/store';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SettingsScreen } from './settings-screen';

vi.mock('../environments/environments-screen', () => ({
  EnvironmentsScreen: () => <div data-testid="env-tab" />,
}));
vi.mock('../notify/notify-section', () => ({
  NotifySection: () => <div data-testid="notify-tab" />,
}));
vi.mock('../ai/ai-section', () => ({ AiSection: () => <div data-testid="ai-tab" /> }));
vi.mock('../update/update-section', () => ({
  UpdateSection: () => <div data-testid="update-tab" />,
}));
vi.mock('../permissions/permissions-screen', () => ({
  PermissionsScreen: () => <div data-testid="perm-tab" />,
}));
vi.mock('../projects/project-actions', () => ({
  useProjectActions: () => ({ openFolder: () => undefined, dialog: null }),
}));

vi.mock('@renderer/lib/trpc', () => {
  const pending = (key: string) => ({
    queryOptions: () => ({ queryKey: [key], queryFn: () => null }),
  });
  return {
    trpc: {
      system: { settings: { ...pending('s'), queryKey: () => ['s'] }, browsers: pending('b') },
      projects: { folder: pending('f') },
    },
    trpcClient: {},
  };
});

afterEach(() => {
  cleanup();
  useAppStore.setState({ settingsTab: 'general', projectId: null });
});

const renderScreen = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <I18nextProvider i18n={createI18n()}>
        <SettingsScreen />
      </I18nextProvider>
    </QueryClientProvider>,
  );

describe('Settings page [U-20]', () => {
  it('has the six groups', () => {
    renderScreen();
    const names = screen.getAllByRole('tab').map((t) => t.textContent);
    expect(names).toEqual([
      'Môi trường',
      'Dự án và nhóm',
      'Tích hợp',
      'Trợ lý AI',
      'Chung',
      'Ứng dụng',
    ]);
  });

  it('shows Environments, integrations, AI and app groups', () => {
    renderScreen();
    fireEvent.click(screen.getByRole('tab', { name: 'Môi trường' }));
    expect(screen.getByTestId('env-tab')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Tích hợp' }));
    expect(screen.getByTestId('notify-tab')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Trợ lý AI' }));
    expect(screen.getByTestId('ai-tab')).toBeTruthy();
  });

  it('has the permission matrix and export under Project and team', () => {
    renderScreen();
    fireEvent.click(screen.getByRole('tab', { name: 'Dự án và nhóm' }));
    expect(screen.getByTestId('perm-tab')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Xuất dự án/ })).toBeTruthy();
  });

  it('opens on the group the store asks for', () => {
    useAppStore.getState().openSettings('env');
    renderScreen();
    expect(screen.getByTestId('env-tab')).toBeTruthy();
    expect(useAppStore.getState().view).toBe('settings');
  });
});
