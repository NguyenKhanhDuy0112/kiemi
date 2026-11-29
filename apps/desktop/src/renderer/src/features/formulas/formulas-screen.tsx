import { Button } from '@renderer/components/ui/button';
import { useAppStore } from '@renderer/lib/store';
import { useTx } from '@renderer/lib/tx';
import { Plus, Sigma } from 'lucide-react';
import { FormulaCard } from './formula-card';
import { useFormulaDraft } from './use-formula-draft';

/** "Công thức": named formulas shared by every test of the project, with a try-out box [P-03]. */
export function FormulasScreen() {
  const tx = useTx();
  const projectId = useAppStore((s) => s.projectId) ?? '';
  const { rows, parsed, dirty, add, patch, remove, save } = useFormulaDraft(projectId);

  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto p-4"
      data-testid="formulas-screen"
    >
      <header>
        <h1 className="flex items-center gap-2 text-lg font-semibold">
          <Sigma className="size-5 text-muted-foreground" aria-hidden />
          {tx('ui.formulas.title')}
        </h1>
        <p className="text-sm text-muted-foreground">
          {tx('ui.formulas.hint', { example: '{{TongDon(gioHang, 0)}}' })}
        </p>
      </header>

      {rows.map((r) => (
        <FormulaCard
          key={r.key}
          row={r}
          all={parsed.ok ? parsed.formulas : {}}
          onChange={(p) => patch(r.key, p)}
          onRemove={() => remove(r.key)}
        />
      ))}

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={add}>
          <Plus /> {tx('ui.formulas.add')}
        </Button>
        <Button size="sm" disabled={!dirty} onClick={() => void save()}>
          {tx('ui.formulas.save')}
        </Button>
        {!parsed.ok && (
          <span className="text-sm text-destructive" role="alert">
            {tx('ui.formulas.invalid', { reason: parsed.error })}
          </span>
        )}
      </div>
    </div>
  );
}
