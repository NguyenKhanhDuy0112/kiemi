import type { PickedElement } from '@kiemi/recorder';
import { elementLabel, toIdentifier } from '@kiemi/recorder/pure';
import type { TestCase } from '@kiemi/schema';
import { savedVariables } from '../editor/doc-model';

/** What can be saved from a pointed element [K-07, P-02]. */
export type SaveKind = 'text' | 'value' | 'table';

export function saveKinds(picked: PickedElement): SaveKind[] {
  const one: SaveKind[] = picked.seen.value !== undefined ? ['value'] : ['text'];
  // Pointing at a cell offers the cell and the whole table.
  const fingerprint = picked.locator.fingerprint?.tag.toLowerCase();
  if (!picked.table) return one;
  return fingerprint === 'table' ? ['table'] : [...one, 'table'];
}

/** A variable name from what the element is called, not yet used by the test. */
export function suggestVarName(picked: PickedElement, kind: SaveKind, doc: TestCase): string {
  const base = toIdentifier(
    kind === 'table' ? elementLabel(picked.table) : elementLabel(picked.locator),
    kind === 'table' ? 'bang' : 'giaTri',
  );
  const taken = new Set([...savedVariables(doc), ...Object.keys(doc.variables)]);
  let name = base;
  for (let n = 2; taken.has(name); n++) name = `${base}${n}`;
  return name;
}

export const VAR_NAME_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** The step that saves it. */
export function saveStep(
  picked: PickedElement,
  kind: SaveKind,
  into: string,
): { action: string; params: Record<string, unknown> } {
  return kind === 'table'
    ? { action: 'extractTable', params: { target: picked.table ?? picked.locator, into } }
    : { action: 'extract', params: { target: picked.locator, from: kind, into } };
}

/** A saved value in one short line: the text, or how many rows. */
export function previewValue(value: unknown): { rows: number; columns: string[] } | string {
  if (Array.isArray(value)) {
    const first = value[0] as Record<string, unknown> | undefined;
    return {
      rows: value.length,
      // `text` and `cells` are what every row has besides its columns.
      columns: Object.keys(first ?? {}).filter((k) => k !== 'text' && k !== 'cells'),
    };
  }
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}
