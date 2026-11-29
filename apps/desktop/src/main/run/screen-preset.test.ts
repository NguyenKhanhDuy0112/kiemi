import { listDevices } from '@kiemi/engine';
import { describe, expect, it } from 'vitest';
import { SCREEN_PRESETS, viewportFor } from './screen-preset';

describe('screen presets [G-03]', () => {
  it('keeps the engine default for "default" and nothing', () => {
    expect(viewportFor('default')).toBeUndefined();
    expect(viewportFor(undefined)).toBeUndefined();
  });
  it('maps sizes and only uses devices Playwright knows', () => {
    expect(viewportFor('desktop')).toEqual({ viewport: { width: 1440, height: 900 } });
    const devices = listDevices();
    for (const p of SCREEN_PRESETS) {
      const d = viewportFor(p)?.device;
      if (d) expect(devices).toContain(d);
    }
  });
});
