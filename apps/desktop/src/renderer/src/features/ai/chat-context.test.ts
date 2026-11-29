import type { TestCase } from '@kiemi/schema';
import { describe, expect, it } from 'vitest';
import { joinContext, stepContext } from './chat-context';

const doc = {
  name: 'Đăng nhập',
  steps: [
    { id: 'a', action: 'goto', params: { url: '{{app}}' } },
    { id: 'b', action: 'fill', params: { value: 'x'.repeat(2000) } },
  ],
  cleanup: [],
} as unknown as TestCase;

describe('context the assistant gets from the Studio [U-22]', () => {
  it('describes the selected step with its number', () => {
    expect(stepContext(doc, 'a')).toBe(
      '[Test] Đăng nhập\n[Selected step #1] goto {"url":"{{app}}"}',
    );
  });

  it('cuts very long params', () => {
    expect(stepContext(doc, 'b')?.endsWith('…')).toBe(true);
  });

  it('has nothing without a doc, a selection or a known step', () => {
    expect(stepContext(null, 'a')).toBeNull();
    expect(stepContext(doc, null)).toBeNull();
    expect(stepContext(doc, 'zzz')).toBeNull();
  });

  it('joins only the parts that exist', () => {
    expect(joinContext([null, ' ', 'a', 'b'])).toBe('a\n\nb');
    expect(joinContext([null, undefined])).toBeNull();
  });
});
