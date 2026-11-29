import { errorMessage } from '@renderer/lib/errors';
import { trpc, trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { toast } from 'sonner';
import { create } from 'zustand';
import { type FormulaRow, fromRows, newRow, toRows } from './formula-edit';

/** Unsaved edits per project: they survive switching away from the formulas [P-11]. */
const useDrafts = create<{ drafts: Record<string, FormulaRow[]> }>(() => ({ drafts: {} }));

const setDraft = (projectId: string, rows: FormulaRow[] | undefined) =>
  useDrafts.setState(({ drafts }) => {
    const { [projectId]: _old, ...rest } = drafts;
    return { drafts: rows ? { ...rest, [projectId]: rows } : rest };
  });

/** The project formulas being edited, in the Library screen and in the Studio panel [P-03]. */
export function useFormulaDraft(projectId: string) {
  const tx = useTx();
  const qc = useQueryClient();
  const project = useQuery({
    ...trpc.projects.get.queryOptions({ id: projectId }),
    enabled: !!projectId,
  });
  const stored = project.data?.formulas;
  const draft = useDrafts((s) => s.drafts[projectId]);
  const saved = useMemo(() => toRows(stored ?? {}), [stored]);
  const rows = draft ?? saved;
  const parsed = fromRows(rows);
  const dirty = parsed.ok && JSON.stringify(parsed.formulas) !== JSON.stringify(stored ?? {});

  return {
    rows,
    parsed,
    dirty,
    add: () => {
      const row = newRow();
      setDraft(projectId, [...rows, row]);
      return row.key;
    },
    patch: (key: string, p: Partial<FormulaRow>) =>
      setDraft(
        projectId,
        rows.map((r) => (r.key === key ? { ...r, ...p } : r)),
      ),
    remove: (key: string) =>
      setDraft(
        projectId,
        rows.filter((r) => r.key !== key),
      ),
    save: async () => {
      if (!parsed.ok) return;
      try {
        await trpcClient.projects.setFormulas.mutate({ id: projectId, formulas: parsed.formulas });
        await qc.invalidateQueries({ queryKey: trpc.projects.get.queryKey({ id: projectId }) });
        setDraft(projectId, undefined);
        toast.success(tx('ui.actions.saved'));
      } catch (err) {
        toast.error(errorMessage(err, tx));
      }
    },
  };
}
