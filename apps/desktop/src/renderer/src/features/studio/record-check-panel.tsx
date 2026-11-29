import { Button } from '@renderer/components/ui/button';
import { type ActionInfo, useActions } from '@renderer/lib/actions';
import { errorMessage } from '@renderer/lib/errors';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  FlaskConical,
  Loader2,
  SquareCheckBig,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { describeTarget } from '../editor/describe';
import { useEditorStore } from '../editor/editor-store';
import { useRecordStore } from '../record/record-store';
import { addRecordedStep, tryDraft } from './add-recorded-step';
import { useCheckDraft } from './check-draft';
import { CheckForm } from './check-form';
import {
  CHECK_GROUPS,
  draftParams,
  elementChecks,
  missingParams,
  observedValue,
  suggestedChecks,
} from './check-types';
import { TryResult } from './try-result';

/**
 * "Thêm kiểm tra" while recording: point at the page, take a check that suits the element, add
 * it where recording is, without stopping [K-07].
 */
export function RecordCheckPanel({
  testId,
  environment,
}: {
  testId: string;
  /** Variables of the environment, for calculations. */
  environment: Record<string, string>;
}) {
  const tx = useTx();
  const { data: actions = [] } = useActions();
  const elements = useEditorStore((s) => s.doc?.elements);
  const doc = useEditorStore((s) => s.doc);
  const picking = useRecordStore((s) => s.picking);
  const pickElement = useRecordStore((s) => s.pickElement);
  const { picked, draft, mode, set, open } = useCheckDraft();
  useEffect(() => open(testId), [open, testId]);
  const [all, setAll] = useState(false);
  const [trying, setTrying] = useState(false);
  /** The last try, for exactly these params: editing them makes it stale. */
  const [tried, setTried] = useState<{
    params: Record<string, unknown>;
    outcome: Awaited<ReturnType<typeof tryDraft>>;
  } | null>(null);

  const forElement = elementChecks(actions);
  const byType = new Map(actions.map((a) => [a.type, a]));
  const label = (type: string) => tx(`ui.steps.${type}.label`, undefined, type);

  const point = async () => {
    try {
      const next = await pickElement(testId);
      if (!next) return;
      set({ picked: next, draft: null });
      setAll(false);
    } catch (err) {
      toast.error(errorMessage(err, tx));
    }
  };

  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const choose = (info: ActionInfo, element: boolean) => {
    set({
      draft: {
        type: info.type,
        params: draftParams(info, element ? (picked ?? undefined) : undefined),
        element,
      },
    });
  };

  const info = draft ? byType.get(draft.type) : undefined;
  const missing = info && draft ? missingParams(info, draft.params) : [];
  const add = () => {
    if (!draft) return;
    addRecordedStep(draft.type, draft.params, { mode });
    toast.success(tx('ui.studio.check.added', { name: label(draft.type) }));
    set({ draft: null, picked: null });
  };

  const tryIt = async () => {
    if (!draft) return;
    const { type, params } = draft;
    setTrying(true);
    try {
      setTried({ params, outcome: await tryDraft(type, params) });
    } catch (err) {
      toast.error(errorMessage(err, tx));
    } finally {
      setTrying(false);
    }
  };

  const pointButton = (
    <Button
      variant={picked ? 'outline' : 'default'}
      className="self-start"
      disabled={picking}
      onClick={() => void point()}
    >
      <Crosshair /> {tx(picked ? 'ui.studio.check.pointAgain' : 'ui.studio.check.point')}
    </Button>
  );

  const list = (types: readonly string[], element: boolean) => (
    <ul className="rounded-md border">
      {types.flatMap((type) => {
        const item = byType.get(type);
        if (!item) return [];
        return [
          <li key={type} className="border-b last:border-b-0">
            <button
              type="button"
              data-check={type}
              className="flex min-h-9 w-full items-center gap-2 px-3 text-left hover:bg-accent"
              onClick={() => choose(item, element)}
            >
              <span className="min-w-0 flex-1 truncate">{label(type)}</span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </button>
          </li>,
        ];
      })}
    </ul>
  );

  const suggested = picked ? suggestedChecks(picked) : [];
  const others = forElement.map((a) => a.type).filter((t) => !suggested.includes(t));
  const shown = picked?.seen.value ?? picked?.seen.text;
  const target = picked && draft?.element ? picked : null;

  const withoutElement = (
    <section aria-label={tx('ui.studio.check.noElement')}>
      <h3 className="mb-1 font-semibold">{tx('ui.studio.check.noElement')}</h3>
      {Object.entries(CHECK_GROUPS).map(([group, types]) => {
        const open = openGroup === group;
        return (
          <div key={group} className="border-b">
            <button
              type="button"
              className="flex min-h-9 w-full items-center gap-1.5 text-left"
              aria-expanded={open}
              onClick={() => setOpenGroup(open ? null : group)}
            >
              {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
              <span className="min-w-0 flex-1 truncate">
                {tx(`ui.studio.check.groups.${group}`)}
              </span>
              <span className="text-[13px] text-muted-foreground">{types.length}</span>
            </button>
            {open && <div className="pb-2">{list(types, false)}</div>}
          </div>
        );
      })}
    </section>
  );

  return (
    <div className="flex min-h-full flex-col text-sm">
      <div className="flex flex-1 flex-col gap-3 p-3">
        {draft && info ? (
          <>
            <button
              type="button"
              className="flex items-center gap-1 self-start text-brand"
              onClick={() => set({ draft: null })}
            >
              <ChevronLeft className="size-4" /> {tx('ui.studio.check.otherType')}
            </button>
            <h3 className="text-[15px] font-semibold">{label(draft.type)}</h3>
            <CheckForm
              key={draft.type}
              info={info}
              params={draft.params}
              elements={elements ?? {}}
              observed={target ? observedValue(draft.type, target) : undefined}
              onChange={(params) => set({ draft: { ...draft, params } })}
              {...(doc
                ? {
                    calc: {
                      doc,
                      environment,
                      lines: draft.calc,
                      onChange: (calc, params) => set({ draft: { ...draft, calc, params } }),
                    },
                  }
                : {})}
            />
          </>
        ) : (
          <>
            {picked ? (
              <div className="rounded-md border bg-background p-2">
                <div className="font-semibold break-words">
                  {describeTarget(picked.locator, elements ?? {}, tx)}
                </div>
                {shown !== undefined && (
                  <div className="line-clamp-2 text-[13px] text-muted-foreground">
                    {tx('ui.studio.check.shows', { value: shown })}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground">{tx('ui.studio.check.intro')}</p>
            )}
            {pointButton}
            {picked && (
              <>
                <h3 className="font-semibold">{tx('ui.studio.check.suited')}</h3>
                {list(suggested, true)}
                <button
                  type="button"
                  className="flex items-center gap-1 self-start font-medium"
                  aria-expanded={all}
                  onClick={() => setAll(!all)}
                >
                  {all ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                  {tx('ui.studio.check.others', { count: others.length })}
                </button>
                {all && list(others, true)}
              </>
            )}
            {withoutElement}
          </>
        )}
      </div>
      {draft && info && (
        // The panel's primary action stays in view [U-26].
        <div className="sticky bottom-0 flex flex-col gap-1 border-t bg-panel p-3">
          {missing.length > 0 && (
            <p className="text-[13px] text-warning-text">
              {tx('ui.studio.check.missing', {
                names: missing.map((m) => tx(`ui.params.${m}`, undefined, m)).join(', '),
              })}
            </p>
          )}
          <fieldset className="mb-1 flex flex-wrap items-center gap-1">
            <legend className="sr-only">{tx('ui.props.mode')}</legend>
            <span className="text-[13px] text-muted-foreground" aria-hidden>
              {tx('ui.props.mode')}
            </span>
            {(['hard', 'soft'] as const).map((m) => (
              <Button
                key={m}
                type="button"
                size="sm"
                variant="outline"
                aria-pressed={mode === m}
                className={cn(mode === m && 'border-brand bg-accent font-semibold')}
                onClick={() => set({ mode: m })}
              >
                {tx(`ui.enums.${m}`)}
              </Button>
            ))}
          </fieldset>
          {tried?.outcome && tried.params === draft.params && (
            <TryResult status={tried.outcome.status} error={tried.outcome.error} />
          )}
          {info.tryable ? (
            <Button
              variant="outline"
              disabled={missing.length > 0 || trying}
              onClick={() => void tryIt()}
            >
              {trying ? <Loader2 className="animate-spin" /> : <FlaskConical />}
              {tx('ui.studio.check.try')}
            </Button>
          ) : (
            <p className="text-[13px] text-muted-foreground">{tx('ui.studio.check.notTryable')}</p>
          )}
          <Button disabled={missing.length > 0} onClick={add}>
            <SquareCheckBig /> {tx('ui.studio.check.add')}
          </Button>
        </div>
      )}
    </div>
  );
}
