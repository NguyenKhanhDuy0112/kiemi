import type { TestCase } from '@kiemi/schema';
import { findStep } from '../editor/doc-model';

const MAX_PARAMS = 600;

/** The selected step as plain text for the assistant, so it knows what "this step" means [U-22]. */
export function stepContext(doc: TestCase | null, selectedId: string | null): string | null {
  if (!doc || !selectedId) return null;
  const step = findStep(doc, selectedId);
  if (!step) return null;
  const params = JSON.stringify((step as { params?: unknown }).params ?? {});
  const index = doc.steps.findIndex((s) => s.id === selectedId);
  return [
    `[Test] ${doc.name}`,
    `[Selected step${index >= 0 ? ` #${index + 1}` : ''}] ${step.action} ${
      params.length > MAX_PARAMS ? `${params.slice(0, MAX_PARAMS)}…` : params
    }`,
  ].join('\n');
}

/** Joins the parts that exist; null when there is nothing to attach. */
export function joinContext(parts: (string | null | undefined)[]): string | null {
  const kept = parts.filter((p): p is string => !!p?.trim());
  return kept.length ? kept.join('\n\n') : null;
}
