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
  | 'quality';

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
  /** Changes the doc without a history entry (live recording) [K-01]. */
  patch(change: (doc: TestCase) => TestCase): void;
  undo(): void;
  redo(): void;
  select(id: string | null): void;
  /** `saved` is the doc the database now holds; later edits stay dirty. */
  markSaved(version: number, saved: TestCase): void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  testId: null,
  doc: null,
  version: 0,
  past: [],
  future: [],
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
      selectedId: null,
      // A reload of the same test keeps what the tester has open.
      panel: get().testId === testId ? get().panel : 'step',
      dirty: false,
      unversioned: doc,
    }),
  apply: (change) => {
    const { doc, past } = get();
    if (!doc) return;
    const next = change(doc);
    if (next === doc) return;
    set({ doc: next, past: [...past, doc].slice(-MAX_HISTORY), future: [], dirty: true });
  },
  checkpoint: () => {
    const { doc, past } = get();
    if (doc) set({ past: [...past, doc].slice(-MAX_HISTORY), future: [] });
  },
  patch: (change) => {
    const { doc } = get();
    if (!doc) return;
    const next = change(doc);
    if (next !== doc) set({ doc: next, dirty: true });
  },
  undo: () => {
    const { doc, past, future } = get();
    const prev = past.at(-1);
    if (!doc || !prev) return;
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
