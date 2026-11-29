import type { TestCase } from '@kiemi/schema';
import { create } from 'zustand';

const MAX_HISTORY = 100;

/** What the Studio's work panel shows: one thing at a time [K-06]. */
export type StudioPanel =
  | 'step'
  | 'add'
  | 'addCheck'
  | 'data'
  | 'variables'
  | 'sessions'
  | 'elements'
  | 'formulas'
  | 'environments'
  | 'recordLog'
  | 'values'
  | 'quality'
  | 'forms'
  | 'assistant'
  | 'history';

interface EditorState {
  testId: string | null;
  doc: TestCase | null;
  /** DB version the doc is based on (optimistic lock). */
  version: number;
  past: TestCase[];
  future: TestCase[];
  selectedId: string | null;
  panel: StudioPanel;
  openPanel(panel: StudioPanel): void;
  dirty: boolean;
  /**
   * The doc as it was when this editing session began, while no history version holds it yet:
   * the next save that changes it keeps one. Null once kept [T-05].
   */
  unversioned: TestCase | null;
  /** A session ends (Run): the next change keeps a new version [T-05]. */
  startSession(): void;
  /** Loads a test fresh from the database (clears history). */
  load(testId: string, doc: TestCase, version: number): void;
  /** Applies an edit; it can be undone (J-06). */
  apply(change: (doc: TestCase) => TestCase): void;
  /** Saves the current doc in the undo history (one undo reverts what follows, e.g. a recording). */
  checkpoint(): void;
  /**
   * Changes the doc without a history entry (live recording) [K-01]. `rebase` applies the same
   * change to the history kept since `holdHistory`, so undoing an edit keeps what was recorded
   * after it [K-06].
   */
  patch(change: (doc: TestCase) => TestCase, rebase?: (older: TestCase) => TestCase): void;
  /** While a recording runs, undo stops at the edits made since now (null = no limit). */
  floor: number | null;
  holdHistory(): void;
  releaseHistory(): void;
  undo(): void;
  redo(): void;
  select(id: string | null): void;
  /** `saved` is the doc the database now holds; later edits stay dirty. */
  markSaved(version: number, saved: TestCase): void;
}

/** Appends to the undo history, dropping the oldest entries (and moving the floor with them). */
function pushed(past: TestCase[], doc: TestCase, floor: number | null) {
  const all = [...past, doc];
  const dropped = Math.max(0, all.length - MAX_HISTORY);
  return {
    past: all.slice(dropped),
    floor: floor === null ? null : Math.max(0, floor - dropped),
  };
}

export const canUndo = (s: { past: readonly TestCase[]; floor: number | null }) =>
  s.past.length > (s.floor ?? 0);

export const useEditorStore = create<EditorState>((set, get) => ({
  testId: null,
  doc: null,
  version: 0,
  past: [],
  future: [],
  floor: null,
  selectedId: null,
  panel: 'step',
  openPanel: (panel) => set({ panel }),
  dirty: false,
  unversioned: null,
  startSession: () => set({ unversioned: get().doc }),
  load: (testId, doc, version) =>
    set({
      testId,
      doc,
      version,
      past: [],
      future: [],
      floor: null,
      selectedId: null,
      // A reload of the same test keeps what the tester has open.
      panel: get().testId === testId ? get().panel : 'step',
      dirty: false,
      unversioned: doc,
    }),
  apply: (change) => {
    const { doc, past, floor } = get();
    if (!doc) return;
    const next = change(doc);
    if (next === doc) return;
    set({ doc: next, ...pushed(past, doc, floor), future: [], dirty: true });
  },
  checkpoint: () => {
    const { doc, past } = get();
    if (doc) set({ past: [...past, doc].slice(-MAX_HISTORY), future: [] });
  },
  patch: (change, rebase) => {
    const { doc, past, future, floor } = get();
    if (!doc) return;
    const next = change(doc);
    if (next === doc) return;
    if (floor === null || !rebase) set({ doc: next, dirty: true });
    else {
      set({
        doc: next,
        past: [...past.slice(0, floor), ...past.slice(floor).map(rebase)],
        future: future.map(rebase),
        dirty: true,
      });
    }
  },
  holdHistory: () => set({ floor: get().past.length }),
  releaseHistory: () => set({ floor: null }),
  undo: () => {
    const { doc, past, future } = get();
    const prev = past.at(-1);
    if (!doc || !prev || !canUndo(get())) return;
    set({ doc: prev, past: past.slice(0, -1), future: [doc, ...future], dirty: true });
  },
  redo: () => {
    const { doc, past, future } = get();
    const [next, ...rest] = future;
    if (!doc || !next) return;
    set({ doc: next, past: [...past, doc], future: rest, dirty: true });
  },
  // Picking a step brings its details forward.
  select: (selectedId) => set(selectedId ? { selectedId, panel: 'step' } : { selectedId }),
  markSaved: (version, saved) => {
    const { doc, unversioned } = get();
    set({ version, dirty: doc !== saved, unversioned: saved === unversioned ? unversioned : null });
  },
}));
