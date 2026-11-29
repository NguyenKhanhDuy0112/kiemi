import { Button } from '@renderer/components/ui/button';
import { useTx } from '@renderer/lib/tx';
import { BookmarkCheck, ListPlus, SquareCheckBig } from 'lucide-react';
import { savedVariables } from '../editor/doc-model';
import { useEditorStore } from '../editor/editor-store';
import { useRecordStore } from '../record/record-store';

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
  // The open check panel has the primary button then [U-23].
  const checking = useEditorStore((s) => s.panel === 'addCheck');
  const offered = useRecordStore((s) => s.offers.reduce((n, o) => n + o.values.length, 0));
  const saved = useEditorStore((s) => (s.doc ? savedVariables(s.doc).length : 0));
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button size="sm" variant={primary ? 'default' : 'outline'} onClick={() => openPanel('add')}>
        <ListPlus /> {tx('ui.studio.add.button')}
      </Button>
      <Button
        size="sm"
        variant={recording && !checking ? 'default' : 'outline'}
        onClick={() => openPanel('addCheck')}
      >
        <SquareCheckBig /> {tx('ui.studio.add.check')}
      </Button>
      {(recording || saved > 0) && (
        <Button size="sm" variant="outline" onClick={() => openPanel('values')}>
          <BookmarkCheck /> {tx('ui.studio.values.title')}
          {saved > 0 && ` (${saved})`}
          {recording && offered > 0 && (
            <span className="rounded bg-info-soft px-1 text-brand">
              {tx('ui.studio.values.waiting', { count: offered })}
            </span>
          )}
        </Button>
      )}
    </div>
  );
}
