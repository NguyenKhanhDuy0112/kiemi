import type { ViewportSettings } from '@kiemi/engine';

/** Screen sizes offered in "Tùy chọn chạy" [G-03]; `default` keeps the engine's size. */
export const SCREEN_PRESETS = ['default', 'laptop', 'desktop', 'tablet', 'mobile'] as const;
export type ScreenPreset = (typeof SCREEN_PRESETS)[number];

/** Viewport / device emulation for a preset; `undefined` = engine default. */
export function viewportFor(preset: ScreenPreset | undefined): ViewportSettings | undefined {
  switch (preset) {
    case 'laptop':
      return { viewport: { width: 1280, height: 720 } };
    case 'desktop':
      return { viewport: { width: 1440, height: 900 } };
    case 'tablet':
      return { device: 'iPad (gen 7)' };
    case 'mobile':
      return { device: 'iPhone 15' };
    default:
      return undefined;
  }
}
