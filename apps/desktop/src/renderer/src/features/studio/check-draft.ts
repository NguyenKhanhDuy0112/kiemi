import type { PickedElement } from '@kiemi/recorder';
import { create } from 'zustand';
import type { CalcLine } from './calc';

export interface CheckDraft {
  type: string;
  params: Record<string, unknown>;
  /** Made for the pointed element (not from the list that needs none). */
  element: boolean;
  /** "Tính toán": the lines the expected value is worked out from. */
  calc?: CalcLine[] | undefined;
}

interface CheckDraftStore {
  testId: string | null;
  picked: PickedElement | null;
  draft: CheckDraft | null;
  mode: 'hard' | 'soft';
  set(patch: Partial<Pick<CheckDraftStore, 'picked' | 'draft' | 'mode'>>): void;
  /** Starts clean for another test. */
  open(testId: string): void;
}

/**
 * The check being made while recording. Kept outside the panel, so opening the formulas or the
 * saved values on the way does not throw it away [K-07].
 */
export const useCheckDraft = create<CheckDraftStore>((set, get) => ({
  testId: null,
  picked: null,
  draft: null,
  mode: 'hard',
  set: (patch) => set(patch),
  open: (testId) => {
    if (get().testId !== testId) set({ testId, picked: null, draft: null, mode: 'hard' });
  },
}));
