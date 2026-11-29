import { Button } from '@renderer/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@renderer/components/ui/dropdown-menu';
import { useTx } from '@renderer/lib/tx';
import { FilePlus2, FolderPlus, Plus } from 'lucide-react';

/** "＋" on a product or folder row: new sub-folder or test right there [U-21]. */
export function AddMenu({
  name,
  onNewTest,
  onNewFolder,
}: {
  name: string;
  onNewTest: () => void;
  onNewFolder: () => void;
}) {
  const tx = useTx();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-7 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 aria-expanded:opacity-100"
          aria-label={tx('ui.tree.addIn', { name })}
        >
          <Plus />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onNewFolder}>
          <FolderPlus /> {tx('ui.tree.newFolder')}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onNewTest}>
          <FilePlus2 /> {tx('ui.tree.newTest')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
