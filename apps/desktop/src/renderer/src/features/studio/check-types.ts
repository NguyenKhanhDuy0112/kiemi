import type { PickedElement } from '@kiemi/recorder';
import type { Locator } from '@kiemi/schema';
import type { ActionInfo } from '@renderer/lib/actions';
import { defaultParams } from '../editor/doc-model';
import type { JsonSchema } from '../editor/schema-form';

export type ElementKind = 'checkable' | 'field' | 'table' | 'clickable' | 'text';

const has = (a: ActionInfo, param: string) => param in ((a.schema as JsonSchema).properties ?? {});

/** Checks that are about one element the tester can point at [K-07]. */
export const elementChecks = (actions: readonly ActionInfo[]) =>
  actions.filter((a) => a.group === 'assert' && has(a, 'target'));

/** Checks added without pointing at anything [K-07]. */
export const pageChecks = (actions: readonly ActionInfo[]) =>
  actions.filter((a) => a.group === 'assert' && !has(a, 'target'));

/** Checks that read a whole table: their target is the table, not the cell pointed at. */
export const TABLE_CHECKS = [
  'assertTable',
  'assertRowTotal',
  'assertSorted',
  'assertAllRows',
  'assertTableCompare',
] as const;

export function elementKind(locator: Locator): ElementKind {
  const tag = locator.fingerprint?.tag.toLowerCase();
  const type = locator.fingerprint?.attributes.type?.toLowerCase();
  const first = locator.strategies[0];
  const role = first?.kind === 'role' ? first.role : locator.fingerprint?.attributes.role;
  if (
    role === 'checkbox' ||
    role === 'radio' ||
    role === 'switch' ||
    (tag === 'input' && (type === 'checkbox' || type === 'radio'))
  )
    return 'checkable';
  if (tag === 'table' || role === 'table' || role === 'grid' || role === 'treegrid') return 'table';
  if (role === 'button' || role === 'link' || tag === 'button' || tag === 'a') return 'clickable';
  if (tag === 'input' && (type === 'button' || type === 'submit')) return 'clickable';
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return 'field';
  if (role === 'textbox' || role === 'combobox' || role === 'spinbutton') return 'field';
  return 'text';
}

const BY_KIND: Record<ElementKind, readonly string[]> = {
  checkable: ['assertState', 'assertVisible'],
  field: [
    'assertValue',
    'assertState',
    'assertFieldError',
    'assertFocus',
    'assertFieldUi',
    'assertVisible',
  ],
  table: [...TABLE_CHECKS, 'assertCount', 'assertVisible'],
  clickable: ['assertVisible', 'assertState', 'assertText'],
  text: ['assertText', 'assertVisible', 'assertExpected', 'assertCount'],
};

const NUMBER_RE = /^[^\p{L}\d]{0,3}-?\d[\d.,\s]*\s*[\p{Sc}%đ]?[^\d]{0,4}$/u;
const DATE_RE = /^\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}/;

/** The checks that suit the element, most likely first. */
export function suggestedChecks(picked: PickedElement): string[] {
  const kind = elementKind(picked.locator);
  const list = [...BY_KIND[kind]];
  const shown = (picked.seen.value ?? picked.seen.text ?? '').trim();
  if (kind === 'text' || kind === 'field') {
    if (DATE_RE.test(shown)) list.unshift('assertDate');
    else if (shown.length <= 40 && NUMBER_RE.test(shown)) list.unshift('assertNumber');
  }
  return [...new Set(list)];
}

/** The target a check of `type` gets for the pointed element. */
export const targetFor = (type: string, picked: PickedElement): Locator =>
  (TABLE_CHECKS as readonly string[]).includes(type)
    ? (picked.table ?? picked.locator)
    : picked.locator;

export function draftParams(info: ActionInfo, picked?: PickedElement): Record<string, unknown> {
  return {
    ...defaultParams(info.schema),
    ...(picked ? { target: targetFor(info.type, picked) } : {}),
  };
}

/** Required params still empty: the check cannot be added yet. */
export function missingParams(info: ActionInfo, params: Record<string, unknown>): string[] {
  const schema = info.schema as JsonSchema;
  return (schema.required ?? []).filter((name) => {
    if (schema.properties?.[name]?.default !== undefined) return false;
    const v = params[name];
    return v === undefined || v === '' || (Array.isArray(v) && v.length === 0);
  });
}
