import { Button } from '@renderer/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@renderer/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@renderer/components/ui/tooltip';
import { useAppStore } from '@renderer/lib/store';
import { trpc } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Ellipsis, MessageSquare, Redo2, Undo2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { canUndo, useEditorStore } from '../editor/editor-store';
import { UpdateNotice } from '../update/update-notice';
import { folderPath } from './breadcrumb';
import { EnvironmentMenu } from './environment-menu';

/** "Project / product / folder" of the open test. */
function useBreadcrumb(productId: string | null, folderId: string | null): string {
  const projectId = useAppStore((s) => s.projectId);
  const input = { projectId: projectId ?? '' };
  const enabled = !!projectId;
  const projects = useQuery(trpc.projects.list.queryOptions());
  const products = useQuery({ ...trpc.products.list.queryOptions(input), enabled });
  const folders = useQuery({ ...trpc.folders.list.queryOptions(input), enabled });
  return [
    projects.data?.find((p) => p.id === projectId)?.name,
    products.data?.find((p) => p.id === productId)?.name,
    ...folderPath(folders.data ?? [], folderId),
  ]
    .filter(Boolean)
    .join(' / ');
}

/**
 * Top bar of the Studio: where the test lives, its name and save state, the environment, then the
 * tools. `children` end with the one primary action [K-06, U-23].
 */
export function StudioHeader({
  name,
  productId,
  folderId,
  status,
  children,
}: {
  name: string;
  productId: string | null;
  folderId: string | null;
  status: ReactNode;
  children: ReactNode;
}) {
  const tx = useTx();
  const openTest = useAppStore((s) => s.openTest);
  const assistantOpen = useEditorStore((s) => s.panel === 'assistant');
  const openPanel = useEditorStore((s) => s.openPanel);
  const toggleAssistant = () => openPanel(assistantOpen ? 'step' : 'assistant');
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const undoable = useEditorStore(canUndo);
  const canRedo = useEditorStore((s) => s.future.length > 0);
  const path = useBreadcrumb(productId, folderId);
  const history = [
    { key: 'undo', icon: Undo2, run: undo, off: !undoable },
    { key: 'redo', icon: Redo2, run: redo, off: !canRedo },
  ] as const;

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
      <Button
        variant="ghost"
        size="icon"
        aria-label={tx('ui.editor.back')}
        onClick={() => openTest(null)}
      >
        <ArrowLeft />
      </Button>
      <div className="min-w-24 flex-1">
        <div className="truncate text-[13px] text-muted-foreground" title={path}>
          {path}
        </div>
        <div className="flex items-center gap-2">
          <h1 className="min-w-0 truncate text-base font-semibold" title={name}>
            {name}
          </h1>
          <span className="shrink-0">{status}</span>
        </div>
      </div>
      <EnvironmentMenu />
      <UpdateNotice />
      {/* Wide windows show these; narrow ones fold them into one menu [U-26]. */}
      <div className="hidden items-center gap-1 min-[1200px]:flex">
        {history.map(({ key, icon: Icon, run, off }) => (
          <Tooltip key={key}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={tx(`ui.editor.${key}`)}
                disabled={off}
                onClick={run}
              >
                <Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{tx(`ui.editor.${key}`)}</TooltipContent>
          </Tooltip>
        ))}
        <Button
          variant="outline"
          size="sm"
          aria-pressed={assistantOpen}
          data-testid="ai-toggle"
          onClick={toggleAssistant}
        >
          <MessageSquare /> {tx('ui.studio.assistant')}
        </Button>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="min-[1200px]:hidden"
            aria-label={tx('ui.studio.overflow')}
          >
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {history.map(({ key, icon: Icon, run, off }) => (
            <DropdownMenuItem key={key} disabled={off} onSelect={run}>
              <Icon /> {tx(`ui.editor.${key}`)}
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem onSelect={toggleAssistant}>
            <MessageSquare /> {tx('ui.studio.assistant')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {children}
    </header>
  );
}
