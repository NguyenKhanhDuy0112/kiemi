import { NameDialog, type NameDialogState } from '@renderer/components/name-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@renderer/components/ui/dropdown-menu';
import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@renderer/components/ui/sidebar';
import { useStartRun } from '@renderer/features/run/run-dialog';
import { SuiteDialog } from '@renderer/features/tests/suite-dialog';
import { errorMessage } from '@renderer/lib/errors';
import { useAppStore } from '@renderer/lib/store';
import { trpc, trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Hash, Layers, Play, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

/** "Bộ test" in the sidebar: open to edit, ▶ to run, ＋ to add, # to run by tag [U-20, H-01]. */
export function SuiteList() {
  const tx = useTx();
  const qc = useQueryClient();
  const projectId = useAppStore((s) => s.projectId) ?? '';
  const startRun = useStartRun();
  const [openSuite, setOpenSuite] = useState<string | null>(null);
  const [dialog, setDialog] = useState<NameDialogState | null>(null);
  const suites = useQuery({
    ...trpc.suites.list.queryOptions({ projectId }),
    enabled: !!projectId,
  });
  const tests = useQuery({
    ...trpc.testCases.list.queryOptions({ projectId }),
    enabled: !!projectId,
  });
  const tags = [...new Set((tests.data ?? []).flatMap((t) => t.tags))].sort((a, b) =>
    a.localeCompare(b),
  );
  if (!projectId) return null;

  const create = () =>
    setDialog({
      title: tx('ui.tree.newSuite'),
      initial: tx('ui.tree.defaultSuiteName'),
      onSubmit: async (name) => {
        try {
          const s = await trpcClient.suites.create.mutate({ projectId, name });
          await qc.invalidateQueries({ queryKey: trpc.suites.list.queryKey({ projectId }) });
          setOpenSuite(s.id);
        } catch (err) {
          toast.error(errorMessage(err, tx));
        }
      },
    });

  return (
    <SidebarGroup data-testid="suite-list">
      <SidebarGroupLabel>{tx('ui.tree.suites')}</SidebarGroupLabel>
      <SidebarGroupAction title={tx('ui.tree.newSuite')} onClick={create}>
        <Plus />
        <span className="sr-only">{tx('ui.tree.newSuite')}</span>
      </SidebarGroupAction>
      <SidebarMenu>
        {(suites.data ?? []).map((s) => (
          <SidebarMenuItem key={s.id}>
            <SidebarMenuButton tooltip={s.name} onClick={() => setOpenSuite(s.id)}>
              <Layers />
              <span>{s.name}</span>
            </SidebarMenuButton>
            <SidebarMenuAction
              aria-label={`${tx('ui.suite.run')}: ${s.name}`}
              onClick={() => void startRun({ kind: 'suite', suiteId: s.id })}
            >
              <Play />
            </SidebarMenuAction>
          </SidebarMenuItem>
        ))}
        {tags.length > 0 && (
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton tooltip={tx('ui.suite.runTag')}>
                  <Hash />
                  <span>{tx('ui.suite.runTag')}</span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {tags.map((tag) => (
                  <DropdownMenuItem
                    key={tag}
                    onSelect={() => void startRun({ kind: 'tag', projectId, tag })}
                  >
                    <Play /> {tag}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        )}
      </SidebarMenu>
      <NameDialog state={dialog} onClose={() => setDialog(null)} />
      {openSuite && (
        <SuiteDialog projectId={projectId} suiteId={openSuite} onClose={() => setOpenSuite(null)} />
      )}
    </SidebarGroup>
  );
}
