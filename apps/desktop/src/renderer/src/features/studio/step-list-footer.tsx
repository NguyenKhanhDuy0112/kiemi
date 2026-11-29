import { Button } from '@renderer/components/ui/button';
import { useTx } from '@renderer/lib/tx';
import { ListPlus, SquareCheckBig } from 'lucide-react';
import { useEditorStore } from '../editor/editor-store';

/**
 * "Thêm bước ( / )" and "Thêm kiểm tra", both opening in the work panel [K-06]. While
 * recording, adding a check is the primary action [U-23].
 */
export function AddButtons({
  primary = false,
  recording = false,
}: {
  primary?: boolean;
  recording?: boolean;
}) {
  const tx = useTx();
  const openPanel = useEditorStore((s) => s.openPanel);
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button size="sm" variant={primary ? 'default' : 'outline'} onClick={() => openPanel('add')}>
        <ListPlus /> {tx('ui.studio.add.button')}
      </Button>
      <Button
        size="sm"
        variant={recording ? 'default' : 'outline'}
        onClick={() => openPanel('addCheck')}
      >
        <SquareCheckBig /> {tx('ui.studio.add.check')}
      </Button>
    </div>
  );
}
