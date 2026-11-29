import type { Step } from '@kiemi/schema';
import { useTx } from '@renderer/lib/tx';
import { toast } from 'sonner';
import { removeStep } from './doc-model';
import { useEditorStore } from './editor-store';

/** Deletes a step with an undo toast instead of a confirmation dialog (U-08). */
export function useDeleteStep() {
  const tx = useTx();
  const apply = useEditorStore((s) => s.apply);
  const undo = useEditorStore((s) => s.undo);
  const select = useEditorStore((s) => s.select);
  return (step: Step) => {
    apply((d) => removeStep(d, step.id));
    select(null);
    toast(
      tx('ui.actions.deleted', {
        name: tx(`ui.steps.${step.action}.label`, undefined, step.action),
      }),
      {
        action: { label: tx('common.undo'), onClick: () => undo() },
      },
    );
  };
}
