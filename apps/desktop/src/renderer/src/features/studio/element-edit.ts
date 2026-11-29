import type { Step, TestCase } from '@kiemi/schema';
import { findStep, updateStep } from '../editor/doc-model';

type ElementLocator = TestCase['elements'][string];

export const hasTarget = (step: Step) => 'target' in step.params;

/** Same doc when the name is empty or unchanged, so no undo entry is made. */
export function renameElement(doc: TestCase, ref: string, name: string): TestCase {
  const el = doc.elements[ref];
  const next = name.trim();
  if (!el || !next || next === el.name) return doc;
  return { ...doc, elements: { ...doc.elements, [ref]: { ...el, name: next } } };
}

export function removeElement(doc: TestCase, ref: string): TestCase {
  const { [ref]: gone, ...elements } = doc.elements;
  return gone ? { ...doc, elements } : doc;
}

export function addElement(doc: TestCase, ref: string, locator: ElementLocator): TestCase {
  return { ...doc, elements: { ...doc.elements, [ref]: locator } };
}

/** Points the target of a step at a saved element. */
export function setTarget(doc: TestCase, stepId: string, ref: string): TestCase {
  const step = findStep(doc, stepId);
  return step ? updateStep(doc, stepId, { params: { ...step.params, target: { ref } } }) : doc;
}
