import { Button } from '@renderer/components/ui/button';
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from '@renderer/components/ui/context-menu';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@renderer/components/ui/dropdown-menu';
import { useTx } from '@renderer/lib/tx';
import { MoreHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';

/** One command of a row; the same list feeds the "…" button and the right-click menu [U-21, U-23]. */
export type MenuEntry =
  | {
      kind: 'item';
      label: string;
      icon: ReactNode;
      run: () => void;
      destructive?: boolean;
      disabled?: boolean;
      hint?: string;
    }
  | { kind: 'sub'; label: string; icon: ReactNode; items: MenuEntry[] }
  | { kind: 'separator' };

export function RowMoreMenu({ entries }: { entries: MenuEntry[] }) {
  const tx = useTx();
  const render = (e: MenuEntry, i: number): ReactNode => {
    if (e.kind === 'separator') return <DropdownMenuSeparator key={`s${i}`} />;
    if (e.kind === 'sub')
      return (
        <DropdownMenuSub key={e.label}>
          <DropdownMenuSubTrigger>
            {e.icon} {e.label}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="max-h-72 overflow-y-auto">
            {e.items.map(render)}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      );
    return (
      <DropdownMenuItem
        key={e.label}
        variant={e.destructive ? 'destructive' : 'default'}
        disabled={e.disabled}
        title={e.hint}
        onSelect={e.run}
      >
        {e.icon} {e.label}
      </DropdownMenuItem>
    );
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-7 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 aria-expanded:opacity-100"
          aria-label={tx('ui.actions.more')}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">{entries.map(render)}</DropdownMenuContent>
    </DropdownMenu>
  );
}

export function RowContextMenu({ entries }: { entries: MenuEntry[] }) {
  const render = (e: MenuEntry, i: number): ReactNode => {
    if (e.kind === 'separator') return <ContextMenuSeparator key={`s${i}`} />;
    if (e.kind === 'sub')
      return (
        <ContextMenuSub key={e.label}>
          <ContextMenuSubTrigger>
            {e.icon} {e.label}
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className="max-h-72 overflow-y-auto">
            {e.items.map(render)}
          </ContextMenuSubContent>
        </ContextMenuSub>
      );
    return (
      <ContextMenuItem
        key={e.label}
        variant={e.destructive ? 'destructive' : 'default'}
        disabled={e.disabled}
        title={e.hint}
        onSelect={e.run}
      >
        {e.icon} {e.label}
      </ContextMenuItem>
    );
  };
  return <ContextMenuContent>{entries.map(render)}</ContextMenuContent>;
}
