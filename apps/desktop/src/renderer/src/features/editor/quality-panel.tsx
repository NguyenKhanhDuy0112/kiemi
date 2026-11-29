import { type LintWarning, lintTest, removeStep, type TestCase } from '@kiemi/schema';
import { Button } from '@renderer/components/ui/button';
import { useAppStore } from '@renderer/lib/store';
import { trpc } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useEditorStore } from './editor-store';

/** Warnings about the test, with a reason and, when possible, a quick fix [CV-07]. */
export function useLintWarnings(doc: TestCase): LintWarning[] {
  const projectId = useAppStore((s) => s.projectId) ?? '';
  const sigs = useQuery({
    ...trpc.coverage.signatures.queryOptions({ projectId }),
    staleTime: 30_000,
  });
  return useMemo(() => lintTest(doc, sigs.data ?? {}), [doc, sigs.data]);
}

/** "Chất lượng test" in the work panel. */
export function QualityPanel({ warnings }: { warnings: LintWarning[] }) {
  const tx = useTx();

  const fix = (w: LintWarning) => {
    if (w.fix.kind !== 'removeStep') return;
    const id = w.fix.stepId;
    useEditorStore.getState().apply((d) => removeStep(d, id));
  };

  if (warnings.length === 0)
    return <p className="p-4 text-sm text-muted-foreground">{tx('ui.lint.clean')}</p>;
  return (
    <ul className="flex flex-col gap-2 p-4">
      {warnings.map((w) => (
        <li
          key={`${w.rule}-${w.stepId ?? ''}`}
          className="rounded-md border bg-background p-2 text-sm"
        >
          <div className="font-medium">{tx(`ui.lint.rules.${w.rule}.title`)}</div>
          <p className="text-[13px] text-muted-foreground">
            {tx(`ui.lint.rules.${w.rule}.why`, w.params)}
          </p>
          {w.fix.kind === 'removeStep' && (
            <Button size="sm" variant="outline" className="mt-1" onClick={() => fix(w)}>
              {tx('ui.lint.removeStep')}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
