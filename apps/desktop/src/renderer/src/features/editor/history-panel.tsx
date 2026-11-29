import { diffTests, type StepChange, type TestCase } from '@kiemi/schema';
import { Button } from '@renderer/components/ui/button';
import { errorMessage } from '@renderer/lib/errors';
import { trpc, trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { stepText } from './describe';
import { useEditorStore } from './editor-store';
import { LabelsEditor } from './labels-editor';

const when = (d: Date | string) => new Date(d).toLocaleString('vi-VN');

/**
 * The test's labels and its earlier versions: pick one to see what differs from now, and restore it
 * [T-05, K-06].
 */
export function HistoryPanel({ testId, doc }: { testId: string; doc: TestCase }) {
  const tx = useTx();
  const qc = useQueryClient();
  const [picked, setPicked] = useState<string | null>(null);
  const history = useQuery({
    ...trpc.testCases.history.queryOptions({ id: testId }),
  });
  const old = useQuery({
    ...trpc.testCases.versionContent.queryOptions({ versionId: picked ?? '' }),
    enabled: picked !== null,
  });
  const diff = useMemo(() => (old.data ? diffTests(old.data, doc) : null), [old.data, doc]);

  const restore = async () => {
    if (!picked) return;
    try {
      const row = await trpcClient.testCases.restoreVersion.mutate({
        id: testId,
        versionId: picked,
      });
      useEditorStore.getState().load(testId, row.content, row.version);
      await qc.invalidateQueries({ queryKey: trpc.testCases.get.queryKey({ id: testId }) });
      await qc.invalidateQueries({ queryKey: trpc.testCases.history.queryKey({ id: testId }) });
      toast.success(tx('ui.history2.restored'));
      setPicked(null);
    } catch (err) {
      toast.error(errorMessage(err, tx));
    }
  };

  const line = (c: StepChange) => {
    const s = 'after' in c ? c.after : c.before;
    const text = stepText(s, doc.elements, tx);
    return `${tx(`ui.history2.kind.${c.kind}`)}: ${text}${'fields' in c ? ` (${c.fields.join(', ')})` : ''}`;
  };

  return (
    <div className="flex flex-col gap-4 p-3" data-testid="history-panel">
      <LabelsEditor />
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">{tx('ui.history2.title')}</h3>
        <p className="text-xs text-muted-foreground">{tx('ui.history2.hint')}</p>
        <ul
          className="max-h-48 overflow-auto rounded-md border"
          aria-label={tx('ui.history2.title')}
        >
          {(history.data ?? []).length === 0 && (
            <li className="p-3 text-sm text-muted-foreground">{tx('ui.history2.empty')}</li>
          )}
          {(history.data ?? []).map((h) => (
            <li key={h.id}>
              <button
                type="button"
                aria-pressed={picked === h.id}
                onClick={() => setPicked(h.id)}
                className={`flex w-full items-baseline justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-accent ${picked === h.id ? 'bg-accent' : ''}`}
              >
                <span>{when(h.savedAt)}</span>
                <span className="text-xs text-muted-foreground">
                  {tx('ui.history2.steps', { count: h.steps })}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="min-w-0 text-sm" data-testid="history-diff">
          {!diff ? (
            <p className="text-muted-foreground">{tx('ui.history2.pick')}</p>
          ) : diff.same ? (
            <p>{tx('ui.history2.same')}</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {diff.nameChanged && (
                <li>
                  {tx('ui.history2.name', {
                    before: diff.nameChanged.before,
                    after: diff.nameChanged.after,
                  })}
                </li>
              )}
              {diff.otherChanges.length > 0 && (
                <li>{tx('ui.history2.other', { parts: diff.otherChanges.join(', ') })}</li>
              )}
              {diff.steps.map((c) => (
                <li key={`${c.kind}-${c.id}`}>{line(c)}</li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <Button size="sm" disabled={!picked} onClick={() => void restore()}>
            {tx('ui.history2.restore')}
          </Button>
        </div>
      </section>
    </div>
  );
}
