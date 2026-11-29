// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createI18n } from '@renderer/i18n';
import { cleanup, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StatusIcon } from '../features/run/step-status';
import { ProgressLine } from './progress-line';

// The store talks to the main process over IPC, which only exists inside the app.
vi.mock('../features/run/run-store', () => ({ useRunStore: () => undefined }));

afterEach(cleanup);

const css = readFileSync(join(__dirname, '../motion.css'), 'utf8');
const show = async (node: React.ReactNode) => {
  const i18n = await createI18n('vi');
  return render(<I18nextProvider i18n={i18n}>{node}</I18nextProvider>);
};

describe('step motion [U-27]', () => {
  it('spins while running and draws the tick when passed', async () => {
    const running = await show(<StatusIcon status="running" />);
    expect(running.container.querySelector('.step-spin')).not.toBeNull();
    running.unmount();
    const passed = await show(<StatusIcon status="passed" />);
    expect(passed.container.querySelector('path.tick-draw')).not.toBeNull();
    expect(screen.getByRole('img').getAttribute('aria-label')).toBeTruthy();
  });

  it('the progress line stays within 0–100% and only moves with transform', async () => {
    const view = await show(<ProgressLine value={7} max={5} label="p" />);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('5');
    const fill = view.container.querySelector<HTMLElement>('.progress-fill');
    expect(fill?.style.transform).toBe('scaleX(1)');
  });

  it('uses the durations of UI-REDESIGN §4 and keeps one gradient, on the skeleton', () => {
    for (const rule of [
      'kiemi-step-in 280ms',
      'kiemi-spin 700ms',
      'kiemi-tick 350ms',
      'transform 500ms',
      'kiemi-blink-dot 1.2s',
      'kiemi-shine 1.3s',
    ])
      expect(css).toContain(rule);
    expect(css.match(/gradient\(/g)).toHaveLength(1);
  });
});
