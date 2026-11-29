import { join } from 'node:path';
import { DbError, type RunRowStatus, type RunTarget, type Services } from '@kiemi/db';
import {
  type EngineEvent,
  environmentSkip,
  type RunRequest,
  type SavedLogin,
  type SimilarCandidate,
  type StepPhase,
} from '@kiemi/engine';
import type { HighlightResult } from '@kiemi/recorder';
import type {
  ArtifactRef,
  Dataset,
  Env,
  Locator,
  RunError,
  RunResult,
  Secrets,
  Step,
  TestCase,
} from '@kiemi/schema';
import { translations } from '@kiemi/shared';
import { v7 as uuidv7 } from 'uuid';
import { type OpenTunnel, prepareNetwork, type TunnelLike, usedProducts } from '../tunnel/network';
import type { EditCommand, HostToWorker, WorkerToHost } from './protocol';
import { viewportFor } from './screen-preset';
import {
  type StartMatrixInput,
  StartMatrixInputSchema,
  type StartRunInput,
  StartRunInputSchema,
} from './start-input';

export type { StartRunInput } from './start-input';

/** One engine utility process, as seen by the main process. */
export interface WorkerHandle {
  send(msg: HostToWorker): void;
  onMessage(listener: (msg: WorkerToHost) => void): void;
  /** Fires once when the process is gone (normal exit, kill or crash). */
  onExit(listener: (code: number) => void): void;
  kill(): void;
}

export type { OpenTunnel, TunnelLike } from '../tunnel/network';

export interface RunManagerDeps {
  services: Services;
  spawnWorker: () => WorkerHandle;
  /** Default parent folder of `<runId>/` artifact folders (`userData/runs`). */
  artifactsRoot: string;
  /** Where a downloaded Chromium lives (`userData/browsers`). */
  browsersPath: string;
  /** Opens one SSH tunnel; called once per distinct SSH setting of the cells a run uses [O-02]. */
  openTunnel?: OpenTunnel;
  /** Called once when a run has ended, e.g. to send notifications [X-03]; must not throw. */
  onFinished?: (runId: string) => void;
  /** Grace period after Stop before the engine process is killed. */
  cancelKillMs?: number;
}

export type FinalStatus = Exclude<RunRowStatus, 'queued' | 'running'>;

/** One test case × dataset row of a run. */
export interface PlannedCase {
  runCaseId: string;
  testCaseId: string;
  testName: string;
  rowIndex?: number | undefined;
  /** Not run: the test is limited to other environments [O-06]. */
  skipped?: RunError | undefined;
}

/** What the renderer receives while a run progresses [N-05, S-03]. */
export type RunFeedEvent =
  | { type: 'plan'; runId: string; target: RunTarget; cases: PlannedCase[] }
  | { type: 'status'; runId: string; status: RunRowStatus; error?: RunError }
  | { type: 'download'; runId: string; percent: number }
  | {
      type: 'debug';
      runId: string;
      runCaseId: string;
      state: 'paused' | 'running';
      stepId: string;
      stepNo: string;
      error?: RunError | undefined;
    }
  | { type: 'engine'; runId: string; runCaseId: string; event: EngineEvent };

interface StepInfo {
  phase: StepPhase;
  stepNo: string;
  session: string;
  parentStepId?: string | undefined;
}

interface ActiveRun {
  runId: string;
  projectId: string;
  history: RunFeedEvent[];
  listeners: Set<() => void>;
  finished: boolean;
  cancelRequested: boolean;
  worker?: WorkerHandle;
  tunnel?: TunnelLike;
  caseIds: Set<string>;
  openCases: Set<string>;
  /** Artifact sub-folder of each case, relative to the run folder ('' = the run folder). */
  caseDirs: Map<string, string>;
  steps: Map<string, StepInfo>;
  /** Data row of each case (inline table or saved dataset), to fix a cell while waiting [FX-10]. */
  rows: Map<string, { testCaseId: string; rowIndex: number; dataset: Dataset }>;
  /** Pick / Highlight answers still awaited from the engine process [FX-03]. */
  waiting: Map<string, { resolve: (value: unknown) => void; fallback: unknown }>;
}

interface CasePlan {
  testCase: TestCase;
  dataset?: Dataset | undefined;
  rowIndex?: number | undefined;
}

const KEEP_FINISHED = 20;

export function datasetOf(
  tc: TestCase,
  services: Services,
  overrideId?: string | null,
  environmentId?: string | null,
): Dataset | undefined {
  // Saved datasets may have their own rows on this environment [O-05].
  if (overrideId) return services.datasets.forRun(overrideId, environmentId);
  const src = tc.dataset;
  if (!src) return undefined;
  if (src.source === 'table')
    return { id: 'table', name: 'table', columns: src.columns, rows: src.rows };
  if (src.source === 'saved') return services.datasets.forRun(src.datasetId, environmentId);
  // Excel/CSV files are imported into a table / saved dataset by the editor.
  return undefined;
}

/** One case per dataset row (or a single case without data). */
function expand(tc: TestCase, dataset: Dataset | undefined, rowIndex?: number): CasePlan[] {
  if (rowIndex !== undefined) return [{ testCase: tc, dataset, rowIndex }];
  if (dataset?.rows.length)
    return dataset.rows.map((_, i) => ({ testCase: tc, dataset, rowIndex: i }));
  return [{ testCase: tc, dataset }];
}

function overall(results: RunResult[], cancelled: boolean): FinalStatus {
  if (results.some((r) => r.status === 'error')) return 'error';
  if (cancelled || results.some((r) => r.status === 'cancelled')) return 'cancelled';
  if (results.some((r) => r.status === 'failed')) return 'failed';
  return 'passed';
}

const withDir = (dir: string, a: ArtifactRef): ArtifactRef =>
  dir ? { ...a, path: `${dir}/${a.path}` } : a;

/**
 * Starts runs (one test, a suite or a tag) in the engine utility process,
 * records progress in the DB and streams it to the renderer [N-05, H-01…H-04].
 * An engine crash marks the run `error`; the app keeps working.
 */
export class RunManager {
  readonly #d: RunManagerDeps;
  readonly #runs = new Map<string, ActiveRun>();

  constructor(deps: RunManagerDeps) {
    this.#d = deps;
  }

  /** Validates and records the run, then runs it in the background. Returns the run id. */
  start(raw: StartRunInput): { runId: string } {
    const input = StartRunInputSchema.parse(raw);
    const s = this.#d.services;
    const opts = input.options;
    const screen = viewportFor(opts.screen);

    // What to run [H-01].
    let projectId: string;
    let target: RunTarget;
    let suiteId: string | null = null;
    let suiteVariables: Record<string, string> | undefined;
    let defaultEnv: string | null | undefined;
    let plans: CasePlan[] = [];
    const t = input.target;
    /** Environment of the run (known before the data: datasets differ per environment). */
    const envFor = (pid: string, suiteEnv?: string | null): string | null =>
      input.environmentId === undefined
        ? (suiteEnv ?? s.environments.list(pid)[0]?.id ?? null)
        : input.environmentId;
    if (t.kind === 'test') {
      const row = s.testCases.get(t.testCaseId);
      projectId = row.projectId;
      target = { kind: 'test', testCaseId: row.id, name: row.name };
      const content = s.testCases.forRun(row.id);
      plans = expand(content, datasetOf(content, s, null, envFor(projectId)), t.rowIndex);
    } else if (t.kind === 'suite') {
      const suite = s.suites.get(t.suiteId);
      projectId = suite.projectId;
      suiteId = suite.id;
      target = { kind: 'suite', suiteId: suite.id, name: suite.name };
      suiteVariables = suite.variables;
      defaultEnv = suite.environmentId;
      for (const item of suite.items) {
        if (!item.enabled) continue;
        const row = s.testCases.repo.find(item.testCaseId);
        if (!row) continue;
        const content = s.testCases.forRun(row.id);
        plans.push(
          ...expand(
            content,
            datasetOf(content, s, item.datasetId, envFor(projectId, suite.environmentId)),
          ),
        );
      }
    } else {
      projectId = t.projectId;
      target = { kind: 'tag', tag: t.tag, name: t.tag };
      const tag = t.tag.toLowerCase();
      for (const summary of s.testCases.list(projectId)) {
        if (!summary.tags.some((x) => x.toLowerCase() === tag)) continue;
        const content = s.testCases.forRun(summary.id);
        plans.push(...expand(content, datasetOf(content, s, null, envFor(projectId))));
      }
    }

    // Where to run it [H-02].
    const environmentId =
      input.environmentId === undefined
        ? (defaultEnv ?? s.environments.list(projectId)[0]?.id ?? null)
        : input.environmentId;
    const { env, secrets } = environmentId
      ? s.environments.forRun(environmentId)
      : { env: undefined, secrets: {} };
    // Production & co.: the UI must have asked twice [O-03, W-10].
    if (env?.protected && input.confirmProtected !== true)
      throw new DbError('CONFIRM_REQUIRED', `Environment "${env.name}" is protected`, {
        environment: env.name,
        environmentId: env.id,
        type: env.type,
      });
    const settings = s.settings.getAll();
    // Project steps plus the workspace library, called by id [O-07].
    const popupRules = s.projects.popupRules(projectId).filter((r) => r.enabled);
    const formulas = s.projects.formulas(projectId);
    const sharedSteps = [
      ...s.sharedSteps.forRun(projectId),
      ...s.sharedResources.sharedStepsForRun(),
    ];
    // Inherited variables [O-04]: workspace → project → the test's product.
    const workspaceVars = settings.workspaceVariables;
    const projectVars = s.projects.get(projectId).variables ?? {};
    const productVars = new Map(
      s.products.list(projectId).map((p) => [p.key, p.variables ?? {}] as const),
    );
    // Stored as Playwright gave it (`storageState()`); the DB only checks the outline.
    const savedLogins = s.savedLogins.forRun(projectId) as unknown as Record<string, SavedLogin>;

    const run = s.runs.create({ projectId, environmentId, suiteId, artifactDir: '', target });
    const artifactDir = join(settings.resultsDir || this.#d.artifactsRoot, run.id);
    s.runs.repo.update(run.id, { artifactDir });

    const active: ActiveRun = {
      runId: run.id,
      projectId,
      history: [],
      listeners: new Set(),
      finished: false,
      cancelRequested: false,
      caseIds: new Set(),
      openCases: new Set(),
      caseDirs: new Map(),
      steps: new Map(),
      rows: new Map(),
      waiting: new Map(),
    };
    this.#runs.set(run.id, active);
    this.#trim();

    const planned: PlannedCase[] = [];
    const requests: RunRequest[] = [];
    plans.forEach((p, i) => {
      const c = s.runs.addCase({ runId: run.id, testCaseId: p.testCase.id, rowIndex: p.rowIndex });
      const dir = plans.length > 1 ? `case-${i + 1}` : '';
      active.caseIds.add(c.id);
      const base = {
        runCaseId: c.id,
        testCaseId: p.testCase.id,
        testName: p.testCase.name,
        ...(p.rowIndex === undefined ? {} : { rowIndex: p.rowIndex }),
      };
      // Limited to other environments: recorded as skipped with the reason, never run [O-06].
      const skip = environmentSkip(p.testCase, env);
      if (skip) {
        const error: RunError = {
          code: 'ENV_SKIPPED',
          message: skip.reason ?? `Skipped on environment ${skip.environment}`,
          details: {
            environment: skip.environment,
            ...(skip.reason ? { reason: skip.reason } : {}),
          },
        };
        s.runs.abortCase(c.id, 'skipped', error);
        planned.push({ ...base, skipped: error });
        return;
      }
      active.openCases.add(c.id);
      if (p.dataset && p.rowIndex !== undefined)
        active.rows.set(c.id, {
          testCaseId: p.testCase.id,
          rowIndex: p.rowIndex,
          dataset: p.dataset,
        });
      active.caseDirs.set(c.id, dir);
      planned.push(base);
      requests.push({
        runId: c.id,
        testCase: p.testCase,
        ...(env ? { env } : {}),
        secrets,
        ...(p.dataset ? { dataset: p.dataset } : {}),
        ...(p.rowIndex === undefined ? {} : { rowIndex: p.rowIndex }),
        sharedSteps,
        ...(popupRules.length ? { popupRules } : {}),
        ...(Object.keys(formulas).length ? { formulas } : {}),
        savedLogins,
        variables: {
          workspace: workspaceVars,
          project: projectVars,
          product:
            productVars.get(p.testCase.product ?? env?.defaultProduct ?? '') ??
            ({} as Record<string, string>),
        },
        ...(suiteVariables ? { suiteVariables } : {}),
        options: {
          defaultStepTimeoutMs: settings.defaultTimeoutSec * 1000,
          ...(screen ? { viewport: screen } : {}),
          ...(opts.failOnConsoleError ? { failOnConsoleError: true } : {}),
          ...(opts.failOnHttpError ? { failOnHttpError: true } : {}),
          ...(opts.startAtStepId && t.kind === 'test' ? { startAtStepId: opts.startAtStepId } : {}),
          artifacts: {
            dir: dir ? join(artifactDir, dir) : artifactDir,
            screenshots: opts.screenshots ?? 'onFailure',
            video: opts.video === true,
            trace: opts.trace === true,
          },
        },
      });
    });

    this.#publish(active, { type: 'plan', runId: run.id, target, cases: planned });
    this.#publish(active, { type: 'status', runId: run.id, status: 'queued' });
    if (requests.length === 0) {
      this.#finish(active, 'passed');
      return { runId: run.id };
    }
    const debugging = (opts.breakpoints?.length ?? 0) > 0 || opts.pauseAtStart === true;
    // Only when asked (the UI asks for a hand-run single test) and the browser is
    // visible: stop on a failure and keep it open for fixing it [FX-01].
    const headless = debugging ? false : (opts.headless ?? settings.headless);
    const pauseOnFail = opts.pauseOnFail === true && !headless;
    void this.#execute(
      active,
      {
        type: 'start',
        requests,
        launch: {
          settings: {
            browser: opts.browser ?? settings.browser,
            // Debugging needs a visible browser [S-03].
            headless,
            ...(opts.slowMoMs ? { slowMoMs: opts.slowMoMs } : {}),
          },
          browsersPath: this.#d.browsersPath,
        },
        stopOnFailure: opts.stopOnFailure === true,
        debug: {
          breakpoints: opts.breakpoints ?? [],
          pauseAtStart: opts.pauseAtStart === true,
          pauseOnFail,
        },
      },
      env,
      secrets,
    );
    return { runId: run.id };
  }

  /**
   * Matrix run [O-09]: one run per environment × browser, started one after another.
   * Protected environments are checked first so nothing starts half-way.
   */
  startMatrix(raw: StartMatrixInput): {
    cells: { environmentId: string; browser: 'msedge' | 'chrome' | 'chromium'; runId: string }[];
  } {
    const input = StartMatrixInputSchema.parse(raw);
    if (input.confirmProtected !== true) {
      for (const id of input.environmentIds) {
        const { env } = this.#d.services.environments.forRun(id);
        if (env.protected)
          throw new DbError('CONFIRM_REQUIRED', `Environment "${env.name}" is protected`, {
            environment: env.name,
            environmentId: env.id,
            type: env.type,
          });
      }
    }
    const cells: {
      environmentId: string;
      browser: 'msedge' | 'chrome' | 'chromium';
      runId: string;
    }[] = [];
    for (const environmentId of input.environmentIds)
      for (const browser of input.browsers) {
        const { runId } = this.start({
          target: input.target,
          environmentId,
          options: { ...input.options, browser },
          ...(input.confirmProtected ? { confirmProtected: true } : {}),
        });
        cells.push({ environmentId, browser, runId });
      }
    return { cells };
  }

  /** Stop button: the engine still runs cleanup steps, then the run ends `cancelled`. */
  cancel(runId: string): boolean {
    const active = this.#runs.get(runId);
    if (!active || active.finished) return false;
    active.cancelRequested = true;
    if (active.worker) {
      active.worker.send({ type: 'cancel' });
      const w = active.worker;
      setTimeout(() => {
        if (!active.finished) w.kill();
      }, this.#d.cancelKillMs ?? 15_000).unref?.();
    }
    return true;
  }

  /** Tạm dừng / Tiếp tục / Bước tiếp / breakpoints while running [S-03, H-03]. */
  control(
    runId: string,
    cmd:
      | { type: 'pause' }
      | { type: 'resume' }
      | { type: 'step' }
      | { type: 'breakpoints'; stepIds: string[] }
      | { type: 'decide'; decision: 'retry' | 'skip' | 'continue' | 'stop' }
      | { type: 'runTo'; stepId: string }
      | EditCommand,
  ): boolean {
    const active = this.#runs.get(runId);
    if (!active || active.finished || !active.worker) return false;
    active.worker.send(cmd);
    return true;
  }

  /** The data row a case runs with, to show it for fixing [FX-10]. */
  rowOf(
    runId: string,
    runCaseId: string,
  ): { columns: string[]; row: Record<string, string>; rowIndex: number } | null {
    const r = this.#runs.get(runId)?.rows.get(runCaseId);
    const row = r?.dataset.rows[r.rowIndex];
    return r && row ? { columns: r.dataset.columns, row: { ...row }, rowIndex: r.rowIndex } : null;
  }

  /**
   * Fixes a cell: the waiting case uses the new row on retry, and the stored
   * data (the test's table, or the saved dataset — on this environment's own
   * rows when it has some) is changed so the next run starts right [FX-10].
   */
  saveRow(runId: string, runCaseId: string, values: Record<string, string>): boolean {
    const active = this.#runs.get(runId);
    const r = active?.rows.get(runCaseId);
    if (!active || !r) return false;
    const s = this.#d.services;
    const row = { ...(r.dataset.rows[r.rowIndex] ?? {}), ...values };
    r.dataset.rows[r.rowIndex] = row;
    this.control(runId, { type: 'edit', row: { runCaseId, values: row } });
    if (r.dataset.id === 'table') {
      const tc = s.testCases.get(r.testCaseId);
      const src = tc.content.dataset;
      if (src?.source === 'table' && src.rows[r.rowIndex]) {
        const rows = src.rows.map((x, i) => (i === r.rowIndex ? row : x));
        s.testCases.save(tc.id, { ...tc.content, dataset: { ...src, rows } });
      }
    } else {
      const env = s.runs.get(runId).environmentId;
      const ds = s.datasets.get(r.dataset.id);
      const own = env ? ds.envRows?.[env] : undefined;
      const edit = (rows: Record<string, string>[]) =>
        rows.map((x, i) => (i === r.rowIndex ? row : x));
      if (env && own) s.datasets.setEnvironmentRows(ds.id, env, edit(own));
      else s.datasets.update(ds.id, { rows: edit(ds.rows) });
    }
    return true;
  }

  /** Lets the tester click an element on the page of the paused run [FX-03]. */
  livePick(runId: string): Promise<Locator | null> {
    return this.#ask<Locator | null>(runId, null, (requestId, strings) => ({
      type: 'livePick',
      requestId,
      strings,
    }));
  }

  /** Shows a locator on the page of the paused run [FX-03]. */
  liveHighlight(runId: string, locator: Locator): Promise<HighlightResult> {
    return this.#ask<HighlightResult>(runId, { count: 0 }, (requestId, strings) => ({
      type: 'liveHighlight',
      requestId,
      strings,
      locator,
    }));
  }

  /** Elements on the paused page that look like the one a step lost [FX-06]. */
  liveSimilar(runId: string, locator: Locator): Promise<SimilarCandidate[]> {
    return this.#ask<SimilarCandidate[]>(runId, [], (requestId) => ({
      type: 'liveSimilar',
      requestId,
      locator,
    }));
  }

  /** Starts recording the tester's actions on the page of the paused run [FX-04]. */
  liveRecordStart(runId: string): boolean {
    const active = this.#runs.get(runId);
    if (!active || active.finished || !active.worker) return false;
    const lang = this.#d.services.settings.getAll().language;
    active.worker.send({ type: 'liveRecordStart', strings: { ...translations[lang].recorder } });
    return true;
  }

  /** Stops that recording; resolves with the steps recorded [FX-04]. */
  liveRecordStop(runId: string): Promise<Step[]> {
    return this.#ask<Step[]>(runId, [], (requestId) => ({ type: 'liveRecordStop', requestId }));
  }

  #ask<T>(
    runId: string,
    fallback: T,
    msg: (requestId: string, strings: Record<string, string>) => HostToWorker,
  ): Promise<T> {
    const active = this.#runs.get(runId);
    if (!active || active.finished || !active.worker) return Promise.resolve(fallback);
    const requestId = uuidv7();
    const lang = this.#d.services.settings.getAll().language;
    const answer = new Promise<T>((resolve) =>
      active.waiting.set(requestId, { resolve: (v) => resolve(v as T), fallback }),
    );
    active.worker.send(msg(requestId, { ...translations[lang].recorder }));
    return answer;
  }

  isRunning(runId: string): boolean {
    const a = this.#runs.get(runId);
    return a !== undefined && !a.finished;
  }

  /** Every event of the run so far, then live ones, until the run ends. */
  async *events(runId: string, signal?: AbortSignal): AsyncGenerator<RunFeedEvent> {
    const active = this.#runs.get(runId);
    if (!active) return;
    let next = 0;
    let wake: (() => void) | undefined;
    const notify = () => wake?.();
    active.listeners.add(notify);
    signal?.addEventListener('abort', notify);
    try {
      while (!signal?.aborted) {
        while (next < active.history.length) {
          yield active.history[next++] as RunFeedEvent;
        }
        if (active.finished) return;
        await new Promise<void>((resolve) => {
          wake = resolve;
        });
        wake = undefined;
      }
    } finally {
      active.listeners.delete(notify);
      signal?.removeEventListener('abort', notify);
    }
  }

  /** Stops every run (app quit). */
  async shutdown(): Promise<void> {
    for (const a of this.#runs.values()) {
      if (!a.finished) {
        a.cancelRequested = true;
        a.worker?.kill();
      }
      await a.tunnel?.close().catch(() => undefined);
    }
  }

  async #execute(
    active: ActiveRun,
    start: Extract<HostToWorker, { type: 'start' }>,
    env: Env | undefined,
    secrets: Secrets,
  ): Promise<void> {
    const s = this.#d.services;
    s.runs.markRunning(active.runId);
    this.#publish(active, { type: 'status', runId: active.runId, status: 'running' });

    let msg = start;
    if (env) {
      try {
        // Each product's cell may need its own SSH tunnel / proxy [O-02].
        const net = await prepareNetwork({
          env,
          secrets,
          used: usedProducts(
            env,
            start.requests.map((r) => r.testCase),
            start.requests[0]?.sharedSteps ?? [],
          ),
          openTunnel: this.#d.openTunnel,
        });
        active.tunnel = { proxyUrl: net.env.proxy?.server ?? '', close: net.close };
        const proxied = net.env;
        msg = { ...start, requests: start.requests.map((r) => ({ ...r, env: proxied })) };
      } catch (err) {
        this.#finish(active, 'error', {
          code: 'SSH_FAILED',
          message: err instanceof Error ? err.message : String(err),
        });
        return;
      }
    }
    if (active.cancelRequested) {
      this.#finish(active, 'cancelled');
      return;
    }

    let worker: WorkerHandle;
    try {
      worker = this.#d.spawnWorker();
    } catch (err) {
      this.#finish(active, 'error', {
        code: 'ENGINE_CRASHED',
        message: err instanceof Error ? err.message : String(err),
      });
      return;
    }
    active.worker = worker;
    worker.onMessage((m) => this.#onMessage(active, m));
    worker.onExit((code) => {
      if (active.finished) return;
      if (active.cancelRequested) this.#finish(active, 'cancelled');
      else
        this.#finish(active, 'error', {
          code: 'ENGINE_CRASHED',
          message: `Engine process exited with code ${code}`,
          details: { exitCode: code },
        });
    });
    worker.send(msg);
  }

  #onMessage(active: ActiveRun, msg: WorkerToHost): void {
    if (active.finished) return;
    const runId = active.runId;
    switch (msg.type) {
      case 'ready':
        return;
      case 'download':
        this.#publish(active, { type: 'download', runId, percent: msg.progress.percent });
        return;
      case 'debug':
        this.#publish(active, {
          type: 'debug',
          runId,
          runCaseId: msg.runCaseId,
          state: msg.state,
          stepId: msg.stepId,
          stepNo: msg.stepNo,
          ...(msg.error ? { error: msg.error } : {}),
        });
        return;
      case 'similarResult':
        active.waiting.get(msg.requestId)?.resolve(msg.candidates);
        active.waiting.delete(msg.requestId);
        return;
      case 'liveRecorded':
        active.waiting.get(msg.requestId)?.resolve(msg.steps);
        active.waiting.delete(msg.requestId);
        return;
      case 'pickResult':
        active.waiting.get(msg.requestId)?.resolve(msg.element?.locator ?? null);
        active.waiting.delete(msg.requestId);
        return;
      case 'highlightResult':
        active.waiting.get(msg.requestId)?.resolve(msg.result);
        active.waiting.delete(msg.requestId);
        return;
      case 'event': {
        const caseId = msg.event.runId;
        if (!active.caseIds.has(caseId)) return;
        if (msg.event.type === 'loginSaved') {
          // Cookies: stored encrypted, never sent to the UI [F-02, N-07].
          this.#saveLogin(active.projectId, msg.event.name, msg.event.login);
          return;
        }
        const event = this.#prefixArtifacts(active, msg.event);
        this.#record(active, event);
        this.#publish(active, { type: 'engine', runId, runCaseId: caseId, event });
        return;
      }
      case 'done':
        this.#finish(active, overall(msg.results, active.cancelRequested));
        return;
      case 'fatal':
        this.#finish(active, active.cancelRequested ? 'cancelled' : 'error', msg.error);
        return;
    }
  }

  #saveLogin(projectId: string, name: string, login: SavedLogin): void {
    try {
      this.#d.services.savedLogins.save(projectId, name, login.state, new Date(login.expiresAt));
    } catch {
      // No OS encryption: the login is simply not kept; later "use login" steps say so.
    }
  }

  /** Makes artifact paths relative to the run folder (cases have sub-folders). */
  #prefixArtifacts(active: ActiveRun, e: EngineEvent): EngineEvent {
    const dir = active.caseDirs.get(e.runId) ?? '';
    if (!dir) return e;
    switch (e.type) {
      case 'artifact':
        return { ...e, artifact: withDir(dir, e.artifact) };
      case 'stepEnd':
        return {
          ...e,
          result: { ...e.result, artifacts: e.result.artifacts.map((a) => withDir(dir, a)) },
        };
      case 'runEnd':
        return {
          ...e,
          result: { ...e.result, artifacts: e.result.artifacts.map((a) => withDir(dir, a)) },
        };
      default:
        return e;
    }
  }

  /** Persists engine progress (run_cases / run_steps / artifacts). */
  #record(active: ActiveRun, e: EngineEvent): void {
    const s = this.#d.services.runs;
    const caseId = e.runId;
    try {
      switch (e.type) {
        case 'runStart':
          s.startCase(caseId);
          return;
        case 'stepStart':
          active.steps.set(`${caseId}:${e.stepId}`, {
            phase: e.phase,
            stepNo: e.stepNo ?? String(e.index + 1),
            session: e.session,
            parentStepId: e.parentStepId,
          });
          return;
        case 'stepEnd': {
          const info = active.steps.get(`${caseId}:${e.result.stepId}`);
          const step = s.recordStep({
            runCaseId: caseId,
            result: e.result,
            phase: info?.phase ?? e.phase,
            stepNo: info?.stepNo ?? String(e.index + 1),
            session: info?.session ?? e.result.session,
            parentStepId: e.parentStepId ?? info?.parentStepId,
          });
          for (const artifact of e.result.artifacts) {
            s.addArtifact({ runId: active.runId, runCaseId: caseId, runStepId: step.id, artifact });
          }
          return;
        }
        case 'runEnd':
          s.finishCase(caseId, e.result);
          for (const artifact of e.result.artifacts) {
            s.addArtifact({ runId: active.runId, runCaseId: caseId, artifact });
          }
          active.openCases.delete(caseId);
          return;
        default:
          return;
      }
    } catch {
      // A failed DB write must not break the live view; the result still streams.
    }
  }

  #finish(active: ActiveRun, status: FinalStatus, error?: RunError): void {
    if (active.finished) return;
    for (const w of active.waiting.values()) w.resolve(w.fallback);
    active.waiting.clear();
    const s = this.#d.services.runs;
    for (const caseId of active.openCases) {
      try {
        // Cases left after "stop on first failure" are skipped [H-04].
        const left = status === 'cancelled' || status === 'error' ? status : 'skipped';
        s.abortCase(caseId, left, left === 'error' ? error : undefined);
      } catch {
        // ignore
      }
    }
    active.openCases.clear();
    try {
      s.finish(active.runId, status);
    } catch {
      // ignore: the feed below still tells the UI.
    }
    active.finished = true;
    this.#publish(active, {
      type: 'status',
      runId: active.runId,
      status,
      ...(error ? { error } : {}),
    });
    active.worker?.kill();
    void active.tunnel?.close().catch(() => undefined);
    try {
      this.#d.onFinished?.(active.runId);
    } catch {
      // a listener never changes the run
    }
  }

  #publish(active: ActiveRun, event: RunFeedEvent): void {
    active.history.push(event);
    for (const l of active.listeners) l();
  }

  /** Keeps the event history of only the latest finished runs in memory. */
  #trim(): void {
    const finished = [...this.#runs.values()].filter((r) => r.finished);
    for (const r of finished.slice(0, Math.max(0, finished.length - KEEP_FINISHED))) {
      this.#runs.delete(r.runId);
    }
  }
}
