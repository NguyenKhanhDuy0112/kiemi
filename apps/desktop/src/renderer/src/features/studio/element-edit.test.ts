import { TestCaseSchema } from '@kiemi/schema';
import { describe, expect, it } from 'vitest';
import { addElement, removeElement, renameElement, setTarget } from './element-edit';

const doc = TestCaseSchema.parse({
  schemaVersion: 2,
  id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f42',
  name: 'T',
  elements: { el_a: { name: 'A', strategies: [{ kind: 'text', value: 'A' }] } },
  steps: [{ id: 's1', action: 'click', params: { target: { ref: 'el_a' }, button: 'left' } }],
});

describe('studio element panel [J-01, K-06]', () => {
  it('renames, and ignores an empty or unchanged name', () => {
    expect(renameElement(doc, 'el_a', ' B ').elements.el_a?.name).toBe('B');
    expect(renameElement(doc, 'el_a', '  ')).toBe(doc);
    expect(renameElement(doc, 'el_a', 'A')).toBe(doc);
    expect(renameElement(doc, 'missing', 'B')).toBe(doc);
  });

  it('takes a library element for a step without touching its other params', () => {
    const locator = { name: 'B', strategies: [{ kind: 'text' as const, value: 'B' }] };
    const next = setTarget(addElement(doc, 'el_b', locator), 's1', 'el_b');
    expect(next.steps[0]?.params).toEqual({ target: { ref: 'el_b' }, button: 'left' });
    expect(Object.keys(removeElement(next, 'el_a').elements)).toEqual(['el_b']);
    expect(removeElement(doc, 'missing')).toBe(doc);
  });
});
