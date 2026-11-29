import { readFileSync } from 'node:fs';
import {
  ElementRefSchema,
  ElementSchema,
  LocatorSchema,
  PopupRulesSchema,
  type Step,
  StepSchema,
} from '@kiemi/schema';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { resolveInside } from '../../results/artifact-path';
import { StartMatrixInputSchema, StartRunInputSchema } from '../../run/start-input';
import { publicProcedure, router } from '../trpc';

const runId = z.object({ runId: z.string().min(1) });

/** Run tests in the engine process, follow them live, read results [M4]. */
export const runsRouter = router({
  start: publicProcedure
    .input(StartRunInputSchema)
    .mutation(({ ctx, input }) => ctx.runs.start(input)),

  /** Matrix run: suite × environments × browsers [O-09]. */
  startMatrix: publicProcedure
    .input(StartMatrixInputSchema)
    .mutation(({ ctx, input }) => ctx.runs.startMatrix(input)),

  cancel: publicProcedure
    .input(runId)
    .mutation(({ ctx, input }) => ({ cancelled: ctx.runs.cancel(input.runId) })),

  /** Tạm dừng / Tiếp tục / Bước tiếp / breakpoints [S-03, H-03]. */
  control: publicProcedure
    .input(
      runId.extend({
        command: z.discriminatedUnion('type', [
          z.object({ type: z.literal('pause') }),
          z.object({ type: z.literal('resume') }),
          z.object({ type: z.literal('step') }),
          z.object({
            type: z.literal('decide'),
            decision: z.enum(['retry', 'skip', 'continue', 'stop']),
          }),
          z.object({ type: z.literal('runTo'), stepId: z.string().min(1) }),
          z.object({
            type: z.literal('edit'),
            step: z.custom<Step>((v) => StepSchema.safeParse(v).success).optional(),
            elements: z.record(ElementRefSchema, ElementSchema).optional(),
            popupRules: PopupRulesSchema.optional(),
            row: z
              .object({ runCaseId: z.string().min(1), values: z.record(z.string(), z.string()) })
              .optional(),
            insert: z
              .object({
                stepId: z.string().min(1),
                where: z.enum(['before', 'after']),
                steps: z.array(z.custom<Step>((v) => StepSchema.safeParse(v).success)).max(50),
              })
              .optional(),
          }),
          z.object({
            type: z.literal('breakpoints'),
            stepIds: z.array(z.string().min(1)).max(500),
          }),
        ]),
      }),
    )
    .mutation(({ ctx, input }) => ({ ok: ctx.runs.control(input.runId, input.command) })),

  /** Data row of a waiting case, to fix a cell [FX-10]. */
  rowOf: publicProcedure
    .input(runId.extend({ runCaseId: z.string().min(1) }))
    .query(({ ctx, input }) => ctx.runs.rowOf(input.runId, input.runCaseId)),

  saveRow: publicProcedure
    .input(
      runId.extend({
        runCaseId: z.string().min(1),
        values: z.record(z.string(), z.string()),
      }),
    )
    .mutation(({ ctx, input }) => ({
      ok: ctx.runs.saveRow(input.runId, input.runCaseId, input.values),
    })),

  /** Click an element on the page of the paused run [FX-03]. */
  livePick: publicProcedure
    .input(runId)
    .mutation(async ({ ctx, input }) => ({ locator: await ctx.runs.livePick(input.runId) })),

  /** Record the tester's actions on the page of the paused run, then take the steps [FX-04]. */
  liveRecord: publicProcedure
    .input(runId.extend({ action: z.enum(['start', 'stop']) }))
    .mutation(async ({ ctx, input }) =>
      input.action === 'start'
        ? { steps: [] as Step[], ok: ctx.runs.liveRecordStart(input.runId) }
        : { steps: await ctx.runs.liveRecordStop(input.runId), ok: true },
    ),

  /** Elements that look like the one a step lost, from its fingerprint [FX-06]. */
  liveSimilar: publicProcedure
    .input(runId.extend({ locator: LocatorSchema }))
    .mutation(async ({ ctx, input }) => ({
      candidates: await ctx.runs.liveSimilar(input.runId, input.locator),
    })),

  /** Show where a locator points on the page of the paused run [FX-03]. */
  liveHighlight: publicProcedure
    .input(runId.extend({ locator: LocatorSchema }))
    .mutation(({ ctx, input }) => ctx.runs.liveHighlight(input.runId, input.locator)),

  /** Stored run with its cases, steps and files [S-04]. */
  get: publicProcedure.input(runId).query(({ ctx, input }) => {
    const run = ctx.services.runs.detail(input.runId);
    const names = new Map<string, string>();
    for (const c of run.cases) {
      if (!names.has(c.testCaseId))
        names.set(c.testCaseId, ctx.services.testCases.repo.find(c.testCaseId, true)?.name ?? '');
    }
    const env = run.environmentId
      ? ctx.services.environments.repo.find(run.environmentId, true)
      : undefined;
    return {
      ...run,
      running: ctx.runs.isRunning(run.id),
      environmentName: env?.name ?? null,
      /** Colour/type/protection for the Run screen and report [O-03]. */
      environment: env
        ? { name: env.name, type: env.type, color: env.color, protected: env.protected }
        : null,
      cases: run.cases.map((c) => ({ ...c, testName: names.get(c.testCaseId) ?? '' })),
    };
  }),

  /** Opens a trace of the run in Playwright's trace viewer [I-03]. */
  openTrace: publicProcedure
    .input(runId.extend({ path: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const run = ctx.services.runs.get(input.runId);
      const file = resolveInside(run.artifactDir ?? '', input.path);
      if (!file) throw new TRPCError({ code: 'BAD_REQUEST', message: 'Not a file of this run' });
      await ctx.desktop?.openTrace(file);
      return { ok: true };
    }),

  /** Shows the run's result folder in Finder / Explorer. */
  openFolder: publicProcedure.input(runId).mutation(({ ctx, input }) => {
    const run = ctx.services.runs.get(input.runId);
    if (run.artifactDir) ctx.desktop?.showInFolder(run.artifactDir);
    return { ok: true };
  }),

  /** Screenshots of the run as data URLs, for the self-contained HTML report [I-05]. */
  screenshots: publicProcedure.input(runId).query(({ ctx, input }) => {
    const run = ctx.services.runs.get(input.runId);
    const out: Record<string, string> = {};
    for (const a of ctx.services.runs.listArtifacts(run.id)) {
      if (a.kind !== 'screenshot') continue;
      const file = resolveInside(run.artifactDir ?? '', a.path);
      if (!file) continue;
      try {
        out[a.path] = `data:image/png;base64,${readFileSync(file).toString('base64')}`;
      } catch {
        // missing file: the report shows the step without its picture
      }
    }
    return out;
  }),

  /** Run history, newest first [S-05]. */
  history: publicProcedure
    .input(
      z.object({
        projectId: z.string().min(1),
        testCaseId: z.string().min(1).optional(),
        suiteId: z.string().min(1).optional(),
        status: z.enum(['queued', 'running', 'passed', 'failed', 'cancelled', 'error']).optional(),
        limit: z.number().int().min(1).max(1000).default(200),
      }),
    )
    .query(({ ctx, input }) => {
      const { projectId, ...filter } = input;
      const envs = new Map(ctx.services.environments.list(projectId).map((e) => [e.id, e.name]));
      return ctx.services.runs.history(projectId, filter).map((r) => ({
        ...r,
        environmentName: r.environmentId ? (envs.get(r.environmentId) ?? null) : null,
      }));
    }),

  /** Last finished result per test, for the test table [U-21]. */
  lastResults: publicProcedure
    .input(z.object({ projectId: z.string().min(1) }))
    .query(({ ctx, input }) =>
      [...ctx.services.runs.lastResults(input.projectId)].map(([testCaseId, r]) => ({
        testCaseId,
        status: r.status,
        at: r.at.toISOString(),
        runId: r.runId,
      })),
    ),

  /** Past + live events of one run; ends when the run ends. */
  events: publicProcedure.input(runId).subscription(async function* ({ ctx, input, signal }) {
    yield* ctx.runs.events(input.runId, signal);
  }),
});
