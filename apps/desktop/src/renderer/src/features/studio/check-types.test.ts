import { createDefaultRegistry } from '@kiemi/engine';
import type { PickedElement } from '@kiemi/recorder';
import type { Locator } from '@kiemi/schema';
import type { ActionInfo } from '@renderer/lib/actions';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  draftParams,
  elementChecks,
  elementKind,
  missingParams,
  suggestedChecks,
  TABLE_CHECKS,
} from './check-types';

const actions = createDefaultRegistry()
  .list()
  .map((a) => ({
    type: a.type,
    group: a.ui.group,
    schema: z.toJSONSchema(a.params, { io: 'input', unrepresentable: 'any' }),
  })) as unknown as ActionInfo[];

const el = (tag: string, attributes: Record<string, string> = {}): Locator => ({
  strategies: [{ kind: 'css', value: tag }],
  fingerprint: { tag, attributes, neighbors: [] },
});
const picked = (locator: Locator, seen: PickedElement['seen'] = {}): PickedElement => ({
  locator,
  seen,
});

describe('checks for a pointed element [K-07]', () => {
  it('knows what kind of element it is', () => {
    expect(elementKind(el('input', { type: 'checkbox' }))).toBe('checkable');
    expect(elementKind(el('input', { type: 'email' }))).toBe('field');
    expect(elementKind(el('table'))).toBe('table');
    expect(elementKind(el('input', { type: 'submit' }))).toBe('clickable');
    expect(elementKind(el('span'))).toBe('text');
  });

  it('puts a number or date check first when the element shows one', () => {
    expect(suggestedChecks(picked(el('td'), { text: '333.124 ₫' }))[0]).toBe('assertNumber');
    expect(suggestedChecks(picked(el('span'), { text: '29/11/2026' }))[0]).toBe('assertDate');
    expect(suggestedChecks(picked(el('span'), { text: 'Đã lưu' }))[0]).toBe('assertText');
    expect(suggestedChecks(picked(el('input'), { value: '12' }))[0]).toBe('assertNumber');
  });

  it('suggests only element checks that exist in the registry', () => {
    const known = new Set(elementChecks(actions).map((a) => a.type));
    for (const locator of [el('input', { type: 'radio' }), el('input'), el('table'), el('a')]) {
      for (const type of suggestedChecks(picked(locator))) expect(known).toContain(type);
    }
    for (const type of TABLE_CHECKS) expect(known).toContain(type);
  });

  it('targets the whole table for table checks and reports what is still missing', () => {
    const cell = { ...picked(el('td')), table: el('table') };
    const table = actions.find((a) => a.type === 'assertSorted') as ActionInfo;
    expect(draftParams(table, cell).target).toBe(cell.table);
    const state = actions.find((a) => a.type === 'assertState') as ActionInfo;
    expect(draftParams(state, cell).target).toBe(cell.locator);
    expect(missingParams(state, draftParams(state, cell))).toEqual(['state']);
    expect(missingParams(state, { ...draftParams(state, cell), state: 'enabled' })).toEqual([]);
  });
});
