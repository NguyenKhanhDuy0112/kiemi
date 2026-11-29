import type { Related, StepChange } from '@kiemi/recorder';
import { toIdentifier } from '@kiemi/recorder/pure';
import type { Locator, Step, TestCase } from '@kiemi/schema';
import { findStep, insertStep, newStepId, savedVariables } from '../editor/doc-model';

/** One value read next to an action, waiting for the tester [K-07]. */
export interface OfferedValue {
  name: string;
  label: string;
  /** What it showed when the action happened. */
  text: string;
  locator: Locator;
}

export interface Offer {
  /** The action the values were read at. */
  stepId: string;
  key: string;
  values: OfferedValue[];
}

/** Actions whose values are still offered; older ones drop off. */
export const MAX_OFFERS = 10;

function freeName(wanted: string, taken: ReadonlySet<string>): string {
  let name = wanted;
  for (let n = 2; taken.has(name); n++) name = `${wanted}${n}`;
  return name;
}

/** Adds what the recorder read around new actions, with names not yet in use. */
export function addOffers(
  offers: readonly Offer[],
  changes: readonly StepChange[],
  doc: TestCase | null,
): Offer[] {
  let out = [...offers];
  for (const c of changes) {
    // A click folded into another step takes its offer with it.
    if (c.type === 'remove') out = out.filter((o) => o.stepId !== c.step.id);
    if (c.type !== 'add' || !('related' in c) || !c.related) continue;
    const related: Related = c.related;
    const taken = new Set([
      ...(doc ? savedVariables(doc) : []),
      ...Object.keys(doc?.variables ?? {}),
      ...out.flatMap((o) => o.values.map((v) => v.name)),
    ]);
    const values = related.values.map((v) => {
      const name = freeName(toIdentifier(v.label, 'giaTri'), taken);
      taken.add(name);
      return { name, label: v.label, text: v.text, locator: v.locator };
    });
    out = [...out, { stepId: c.step.id, key: related.key, values }].slice(-MAX_OFFERS);
  }
  return out;
}

/** The offer without one value; an empty offer goes. */
export function dropOffered(offers: readonly Offer[], stepId: string, index: number): Offer[] {
  return offers
    .map((o) =>
      o.stepId === stepId ? { ...o, values: o.values.filter((_, i) => i !== index) } : o,
    )
    .filter((o) => o.values.length > 0);
}

/**
 * The step that saves a kept value, placed before the action: that is when the page showed it.
 * Undefined if the action is gone.
 */
export function keepOffered(
  doc: TestCase,
  stepId: string,
  value: OfferedValue,
  name: string,
): TestCase | undefined {
  const action = findStep(doc, stepId);
  if (!action) return undefined;
  const field = ['input', 'textarea', 'select'].includes(
    value.locator.fingerprint?.tag.toLowerCase() ?? '',
  );
  const step: Step = {
    id: newStepId(doc),
    action: 'extract',
    params: { target: value.locator, from: field ? 'value' : 'text', into: name },
    session: action.session,
    enabled: true,
    mode: 'hard',
  };
  return insertStep(doc, step, { beforeId: stepId });
}
