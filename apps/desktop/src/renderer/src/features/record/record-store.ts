import type { HighlightResult, PickedElement, StepChange, Suggestion } from '@kiemi/recorder';
import type { Locator, RunError, Step, TestCase } from '@kiemi/schema';
import type { TryOutcome } from '@main/run/protocol';
import { trpcClient } from '@renderer/lib/trpc';
import { create } from 'zustand';
import { useEditorStore } from '../editor/editor-store';
import { applyRecordChanges, followEdit, newTrack, type RecordTrack } from './apply-changes';
import { addOffers, dropOffered, keepOffered, type Offer } from './offers';
import { appendLog, type LogEntry, logChanges } from './record-log';

export type RecordState = 'idle' | 'starting' | 'recording' | 'error';

/** A password typed while recording, waiting for "Lưu thành bí mật?" [K-05]. */
export interface PasswordPrompt {
  stepId: string;
  value: string;
  target: unknown;
}

interface StartOptions {
  testId: string;
  mode: 'record' | 'inspect';
  url?: string | undefined;
  afterStepId?: string | undefined;
  loginName?: string | undefined;
  /** The environment chosen in the app; undefined = the first one, null = none. */
  environmentId?: string | null | undefined;
}

interface RecordStore {
  recordingId: string | null;
  testId: string | null;
  mode: 'record' | 'inspect';
  state: RecordState;
  error: RunError | null;
  environmentId: string | null;
  /** The recorder's steps and where the next one goes. */
  track: RecordTrack;
  paused: boolean;
  suggestions: Suggestion[];
  /** Values saved while recording, as the recording browser holds them [K-07]. */
  values: Record<string, unknown>;
  /**
   * Runs one read-only step on the page now open, without adding or recording it; keeps the
   * values it saves. Null when nothing is being recorded [K-07].
   */
  tryStep(step: Step): Promise<TryOutcome | null>;
  /** Values read next to recorded actions, not kept or dropped yet [K-07]. */
  offers: Offer[];
  keepValue(stepId: string, index: number, name: string): Promise<void>;
  dropValue(stepId: string, index: number): void;
  /** "Nhật ký ghi": kept after stopping, until the next recording. */
  log: LogEntry[];
  /** Steps typed into password fields: masked in the log. */
  secretIds: ReadonlySet<string>;
  passwords: PasswordPrompt[];
  prefixFailed: boolean;
  download: number | null;
  /** Called with the name when a login is saved; and with the count when stopped. */
  onNotice?: (n: { kind: 'loginSaved'; name: string } | { kind: 'stopped'; count: number }) => void;
  start(o: StartOptions): Promise<void>;
  stop(): Promise<void>;
  setPaused(paused: boolean): Promise<void>;
  /** Records the next steps after this one [K-06]. */
  recordAfter(stepId: string): void;
  /** Pick an element in the browser; opens a Pick-only browser if none is open [C-06]. */
  pick(testId: string): Promise<Locator | null>;
  /** True while waiting for the tester to click an element in the browser [K-06]. */
  picking: boolean;
  cancelPick(): Promise<void>;
  /** `pick` with what the element shows, for adding a check [K-07]. */
  pickElement(testId: string): Promise<PickedElement | null>;
  highlight(testId: string, locator: Locator): Promise<HighlightResult>;
  resolveSuggestion(id: string, accept: boolean): Promise<void>;
  dropPassword(stepId: string): void;
}

/** True while the recorder's own changes are being written into the editor. */
let fromRecorder = false;
const EMPTY_DOC = {
  schemaVersion: 2,
  id: 'x',
  name: 'x',
  tags: [],
  sessions: [],
  elements: {},
  variables: {},
  steps: [],
  cleanup: [],
} as unknown as TestCase;

let unsubscribe: (() => void) | undefined;
let ready: { promise: Promise<void>; resolve: () => void } | undefined;
const newReady = () => {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => {
    resolve = r;
  });
  ready = { promise, resolve };
};

export const useRecordStore = create<RecordStore>((set, get) => {
  const applyChanges = (changes: StepChange[]) => {
    const s = get();
    if (s.mode !== 'record') return;
    const editor = useEditorStore.getState();
    let track = s.track;
    if (editor.testId === s.testId) {
      const before = track;
      fromRecorder = true;
      editor.patch(
        (doc) => {
          const out = applyRecordChanges(doc, before, changes);
          track = out.track;
          return out.doc;
        },
        (older) => applyRecordChanges(older, before, changes).doc,
      );
      fromRecorder = false;
    } else {
      // The editor is closed: keep the mirror in sync anyway.
      track = applyRecordChanges(EMPTY_DOC, track, changes).track;
    }
    const passwords = [...s.passwords];
    for (const c of changes) {
      if (c.type === 'remove') continue;
      if ('password' in c && c.password) {
        const at = passwords.findIndex((p) => p.stepId === c.step.id);
        const p = {
          stepId: c.step.id,
          value: String(c.step.params.value ?? ''),
          target: c.step.params.target,
        };
        if (at >= 0) passwords[at] = p;
        else passwords.push(p);
      }
    }
    // A value saved from the toolbar in the page is read right away, so it can be used.
    for (const c of changes) {
      if (c.type === 'add' && (c.step.action === 'extract' || c.step.action === 'extractTable')) {
        void get()
          .tryStep(c.step)
          .catch(() => undefined);
      }
    }
    const secretIds = new Set([...s.secretIds, ...passwords.map((p) => p.stepId)]);
    set({ offers: addOffers(s.offers, changes, useEditorStore.getState().doc) });
    set({ track, passwords, secretIds, log: logChanges(s.log, changes, secretIds, Date.now()) });
  };

  // Anything else that changes the open test is the tester: those steps are theirs now.
  useEditorStore.subscribe((editor, prev) => {
    const s = get();
    if (fromRecorder || !s.recordingId || s.mode !== 'record') return;
    if (editor.testId !== s.testId || prev.testId !== s.testId) return;
    if (!editor.doc || !prev.doc || editor.doc === prev.doc) return;
    const { track, seal } = followEdit(prev.doc, editor.doc, s.track);
    set({ track });
    for (const stepId of seal) {
      void trpcClient.recorder.seal.mutate({ recordingId: s.recordingId, stepId });
    }
  });

  /** The event feed ended without a final status. */
  const lost = (recordingId: string) => {
    if (get().recordingId !== recordingId) return;
    useEditorStore.getState().releaseHistory();
    set({ state: 'idle', recordingId: null });
  };

  const note = (type: 'paused' | 'resumed' | 'stopped') =>
    set({ log: appendLog(get().log, { at: Date.now(), type }) });

  const follow = (recordingId: string) => {
    unsubscribe?.();
    const sub = trpcClient.recorder.events.subscribe(
      { recordingId },
      {
        onData: (e) => {
          if (get().recordingId !== recordingId) return;
          switch (e.type) {
            case 'status':
              if (e.state === 'recording') {
                set({
                  state: 'recording',
                  download: null,
                  prefixFailed: !!e.prefixStatus && e.prefixStatus !== 'passed',
                });
                ready?.resolve();
              } else if (e.state === 'error') {
                useEditorStore.getState().releaseHistory();
                set({ state: 'error', error: e.error ?? null, recordingId: null });
                ready?.resolve();
              } else if (e.state === 'stopped') {
                const count = get().track.recorded.length;
                if (get().mode === 'record') note('stopped');
                if (get().mode === 'record') get().onNotice?.({ kind: 'stopped', count });
                useEditorStore.getState().releaseHistory();
                set({ state: 'idle', recordingId: null, suggestions: [] });
                ready?.resolve();
              }
              return;
            case 'paused':
              set({ paused: e.paused });
              note(e.paused ? 'paused' : 'resumed');
              return;
            case 'download':
              set({ download: e.percent });
              return;
            case 'changes':
              applyChanges(e.changes);
              return;
            case 'suggestions':
              set({ suggestions: e.list });
              return;
            case 'stopRequest':
              void get().stop();
              return;
            case 'loginSaved':
              set({ log: appendLog(get().log, { at: Date.now(), type: 'login', name: e.name }) });
              get().onNotice?.({ kind: 'loginSaved', name: e.name });
              return;
            default:
              return;
          }
        },
        onComplete: () => lost(recordingId),
        onError: () => lost(recordingId),
      },
    );
    unsubscribe = () => sub.unsubscribe();
  };

  const ensureSession = async (testId: string) => {
    const s = get();
    if (s.recordingId && s.testId === testId && s.state !== 'error') {
      if (s.state === 'starting') await ready?.promise;
      return get().recordingId;
    }
    // Pick-only browser opens where the test starts.
    const doc = useEditorStore.getState().doc;
    const first = doc?.steps.find((x) => x.action === 'goto')?.params.url;
    await get().start({
      testId,
      mode: 'inspect',
      ...(typeof first === 'string' && !first.includes('{{') ? { url: first } : {}),
    });
    await ready?.promise;
    return get().recordingId;
  };

  return {
    recordingId: null,
    testId: null,
    mode: 'record',
    state: 'idle',
    error: null,
    environmentId: null,
    track: newTrack(null),
    paused: false,
    picking: false,
    suggestions: [],
    values: {},
    offers: [],
    log: [],
    secretIds: new Set(),
    passwords: [],
    prefixFailed: false,
    download: null,

    async start(o) {
      newReady();
      const editor = useEditorStore.getState();
      const doc = editor.testId === o.testId ? editor.doc : null;
      const anchorId = o.afterStepId ?? doc?.steps.at(-1)?.id ?? null;
      set({
        state: 'starting',
        error: null,
        testId: o.testId,
        mode: o.mode,
        track: newTrack(anchorId),
        paused: false,
        suggestions: [],
        // A Pick-only browser does not wipe the log of the last recording.
        ...(o.mode === 'record'
          ? {
              log: [{ at: Date.now(), type: 'started' as const }],
              secretIds: new Set<string>(),
              values: {},
              offers: [],
            }
          : {}),
        passwords: [],
        prefixFailed: false,
        download: null,
      });
      try {
        const info = await trpcClient.recorder.start.mutate({
          testCaseId: o.testId,
          mode: o.mode,
          ...(o.url ? { url: o.url } : {}),
          ...(o.afterStepId ? { afterStepId: o.afterStepId } : {}),
          ...(o.loginName ? { loginName: o.loginName } : {}),
          ...(o.environmentId === undefined ? {} : { environmentId: o.environmentId }),
        });
        // One undo removes everything recorded.
        if (o.mode === 'record' && editor.testId === o.testId) {
          editor.checkpoint();
          editor.holdHistory();
        }
        set({ recordingId: info.recordingId, environmentId: info.environmentId });
        follow(info.recordingId);
      } catch (err) {
        set({ state: 'error', error: { code: 'ENGINE_ERROR', message: String(err) } });
        ready?.resolve();
        throw err;
      }
    },

    async stop() {
      const id = get().recordingId;
      if (id) await trpcClient.recorder.stop.mutate({ recordingId: id });
    },

    async setPaused(paused) {
      const id = get().recordingId;
      if (id) await trpcClient.recorder.pause.mutate({ recordingId: id, paused });
    },

    recordAfter(stepId) {
      const { recordingId, track } = get();
      if (!recordingId) return;
      // The next action starts a new step there instead of merging into the last one.
      const last = track.recorded.at(-1)?.id;
      const sealed = new Set(track.sealed);
      if (last && !sealed.has(last)) {
        sealed.add(last);
        void trpcClient.recorder.seal.mutate({ recordingId, stepId: last });
      }
      set({ track: { ...track, cursor: stepId, sealed } });
    },

    async tryStep(step) {
      const { recordingId } = get();
      const doc = useEditorStore.getState().doc;
      if (!recordingId || !doc) return null;
      const outcome = await trpcClient.recorder.try.mutate({
        recordingId,
        step,
        elements: doc.elements,
        testVariables: doc.variables,
      });
      if (outcome && get().recordingId === recordingId) set({ values: outcome.variables });
      return outcome;
    },

    async keepValue(stepId, index, name) {
      const value = get().offers.find((o) => o.stepId === stepId)?.values[index];
      const { doc } = useEditorStore.getState();
      if (!value || !doc || !keepOffered(doc, stepId, value, name)) return;
      useEditorStore.getState().apply((d) => keepOffered(d, stepId, value, name) ?? d);
      set({
        offers: dropOffered(get().offers, stepId, index),
        // Read then, so it is what the page showed then.
        values: { ...get().values, [name]: value.text },
      });
      const id = get().recordingId;
      if (id)
        await trpcClient.recorder.setValue.mutate({ recordingId: id, name, value: value.text });
    },

    dropValue(stepId, index) {
      set({ offers: dropOffered(get().offers, stepId, index) });
    },

    async pick(testId) {
      return (await get().pickElement(testId))?.locator ?? null;
    },

    async pickElement(testId) {
      const id = await ensureSession(testId);
      if (!id) return null;
      set({ picking: true });
      try {
        const { element } = await trpcClient.recorder.pick.mutate({ recordingId: id });
        // Leaves the chosen element marked for a moment, so the tester sees what was taken.
        if (element) {
          void trpcClient.recorder.highlight.mutate({ recordingId: id, locator: element.locator });
        }
        return element;
      } finally {
        set({ picking: false });
      }
    },

    async cancelPick() {
      const id = get().recordingId;
      if (id) await trpcClient.recorder.cancelPick.mutate({ recordingId: id });
    },

    async highlight(testId, locator) {
      const id = await ensureSession(testId);
      if (!id) return { count: 0 };
      return trpcClient.recorder.highlight.mutate({ recordingId: id, locator });
    },

    async resolveSuggestion(id, accept) {
      const rid = get().recordingId;
      set({ suggestions: get().suggestions.filter((s) => s.id !== id) });
      if (rid) await trpcClient.recorder.suggestion.mutate({ recordingId: rid, id, accept });
    },

    dropPassword(stepId) {
      set({ passwords: get().passwords.filter((p) => p.stepId !== stepId) });
    },
  };
});
