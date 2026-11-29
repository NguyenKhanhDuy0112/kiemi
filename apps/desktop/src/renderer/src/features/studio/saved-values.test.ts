import type { PickedElement } from '@kiemi/recorder';
import { type Locator, TestCaseSchema } from '@kiemi/schema';
import { describe, expect, it } from 'vitest';
import { previewValue, saveKinds, saveStep, suggestVarName } from './saved-values';

const el = (tag: string, name?: string): Locator => ({
  strategies: name ? [{ kind: 'label', value: name }] : [{ kind: 'css', value: tag }],
  fingerprint: { tag, attributes: {}, neighbors: [] },
});
const doc = TestCaseSchema.parse({
  schemaVersion: 2,
  id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f22',
  name: 't',
  steps: [{ id: 's1', action: 'extract', params: { from: 'url', into: 'donGia' } }],
});

describe('saving values while recording [K-07, P-02]', () => {
  it('offers the cell and the whole table, or the field value', () => {
    const cell: PickedElement = { locator: el('td'), seen: { text: 'a' }, table: el('table') };
    expect(saveKinds(cell)).toEqual(['text', 'table']);
    expect(saveKinds({ locator: el('table'), seen: {}, table: el('table') })).toEqual(['table']);
    expect(saveKinds({ locator: el('input'), seen: { value: '1' } })).toEqual(['value']);
  });

  it('proposes a free name and makes the matching step', () => {
    const picked: PickedElement = { locator: el('span', 'Đơn giá'), seen: { text: '5' } };
    expect(suggestVarName(picked, 'text', doc)).toBe('donGia2');
    expect(suggestVarName({ locator: el('td'), seen: {} }, 'table', doc)).toBe('bang');
    expect(saveStep(picked, 'text', 'gia')).toMatchObject({
      action: 'extract',
      params: { from: 'text', into: 'gia' },
    });
    const table = el('table');
    expect(saveStep({ ...picked, table }, 'table', 'gio')).toEqual({
      action: 'extractTable',
      params: { target: table, into: 'gio' },
    });
  });

  it('shows a table by its size and columns', () => {
    expect(previewValue([{ Tên: 'a', text: 'a', cells: ['a'] }])).toEqual({
      rows: 1,
      columns: ['Tên'],
    });
    expect(previewValue('129.000')).toBe('129.000');
  });
});
