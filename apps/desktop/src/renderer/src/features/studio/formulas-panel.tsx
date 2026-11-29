import { callsFormula, type TestCase } from '@kiemi/schema';
import { Button } from '@renderer/components/ui/button';
import { useAppStore } from '@renderer/lib/store';
import { trpc } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { flatten } from '../editor/doc-model';
import { useEditorStore } from '../editor/editor-store';
import { FormulaCard } from '../formulas/formula-card';
import { useFormulaDraft } from '../formulas/use-formula-draft';
import { useRecordStore } from '../record/record-store';
import { valuesAtHand } from './values-at-hand';

/**
 * "Công thức" in the work panel: make or edit a project formula, try it step by step with the
 * values the test has, and see where it is used [P-11].
 */
export function FormulasPanel({
  testId,
  doc,
  environment,
}: {
  testId: string;
  doc: TestCase;
  environment: Record<string, string>;
}) {
  const tx = useTx();
  const projectId = useAppStore((s) => s.projectId) ?? '';
  const select = useEditorStore((s) => s.select);
  const { rows, parsed, dirty, add, patch, remove, save } = useFormulaDraft(projectId);
  const usages = useQuery({
    ...trpc.formulas.usages.queryOptions({ projectId }),
    enabled: !!projectId,
    staleTime: 10_000,
  });
  const recorded = useRecordStore((s) => s.values);
  const defaults = valuesAtHand(doc, environment, recorded);
  const steps = flatten(doc);

  const usage = (name: string) => {
    // Own steps are read live from the editor; the other tests come from the database.
    const here = steps.filter((r) => callsFormula(ownParams(r.step.params), name));
    const others = (usages.data?.[name] ?? []).filter((t) => t.id !== testId);
    return (
      <p className="flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted-foreground">
        {here.length === 0 && others.length === 0
          ? tx('ui.elements.unused')
          : `${tx('ui.elements.usedIn')}:`}
        {here.map((r) => (
          <button
            key={r.step.id}
            type="button"
            className="text-brand underline"
            onClick={() => select(r.step.id)}
          >
            {tx('ui.elements.step', { no: r.no })}
          </button>
        ))}
        {others.length > 0 && (
          <span title={others.map((t) => t.name).join('\n')}>
            {tx('ui.studio.otherTests', { count: others.length })}
          </span>
        )}
      </p>
    );
  };

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 p-3">
        {rows.length === 0 && (
          <p className="text-sm text-muted-foreground">{tx('ui.studio.noFormula')}</p>
        )}
        {rows.map((r) => (
          <FormulaCard
            key={r.key}
            row={r}
            all={parsed.ok ? parsed.formulas : {}}
            onChange={(p) => patch(r.key, p)}
            onRemove={() => remove(r.key)}
            defaults={defaults}
            usage={usage(r.name.trim())}
          />
        ))}
        {!parsed.ok && (
          <p className="text-sm text-destructive" role="alert">
            {tx('ui.formulas.invalid', { reason: parsed.error })}
          </p>
        )}
      </div>
      {/* The panel's own actions stay in view at the bottom [U-26]. */}
      <div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-panel p-3">
        <Button variant="outline" size="sm" onClick={add}>
          <Plus /> {tx('ui.formulas.add')}
        </Button>
        <Button variant="outline" size="sm" disabled={!dirty} onClick={() => void save()}>
          {tx('ui.formulas.save')}
        </Button>
      </div>
    </div>
  );
}

/** Without the nested step lists, so a loop is not listed for what its inner steps use. */
function ownParams(params: Record<string, unknown>): unknown[] {
  return Object.entries(params)
    .filter(([key]) => key !== 'steps' && key !== 'else')
    .map(([, value]) => value);
}
