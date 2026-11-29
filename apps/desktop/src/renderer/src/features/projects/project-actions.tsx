import { NameDialog, type NameDialogState } from '@renderer/components/name-dialog';
import { errorMessage } from '@renderer/lib/errors';
import { useAppStore } from '@renderer/lib/store';
import { trpc, trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { toast } from 'sonner';
import { openProjectFolder } from './project-folder';

/**
 * Project-level commands shared by the sidebar's project switcher and the Test screen's
 * "Tạo mới ▾" [O-12, R-15, O-11]: new project, from a template, clone, open a folder.
 */
export function useProjectActions(): {
  templates: { key: string }[];
  newProject(): void;
  fromTemplate(key: string): void;
  cloneCurrent(): void;
  openFolder(): void;
  dialog: ReactNode;
} {
  const tx = useTx();
  const qc = useQueryClient();
  const setProject = useAppStore((s) => s.setProject);
  const projectId = useAppStore((s) => s.projectId);
  const projects = useQuery(trpc.projects.list.queryOptions());
  const templates = useQuery(trpc.projects.templates.queryOptions());
  const [state, setState] = useState<NameDialogState | null>(null);
  const current = projects.data?.find((p) => p.id === projectId);

  /** Creates a project from `make`, refreshes the list and switches to it. */
  const create = (
    title: string,
    initial: string,
    make: (name: string) => Promise<{ id: string }>,
  ) =>
    setState({
      title,
      initial,
      onSubmit: async (name) => {
        try {
          const p = await make(name);
          await qc.invalidateQueries({ queryKey: trpc.projects.list.queryKey() });
          setProject(p.id);
        } catch (err) {
          toast.error(errorMessage(err, tx));
        }
      },
    });

  return {
    templates: templates.data ?? [],
    newProject: () =>
      create(tx('ui.nav.newProject'), tx('ui.nav.newProject'), (name) =>
        trpcClient.projects.create.mutate({ name }),
      ),
    fromTemplate: (key) => {
      const label = tx(`ui.templates.${key}`);
      create(label, label, (name) => trpcClient.projects.createFromTemplate.mutate({ key, name }));
    },
    cloneCurrent: () => {
      if (!current) return;
      create(
        tx('ui.templates.cloneMenu'),
        tx('ui.templates.cloneName', { name: current.name }),
        (name) => trpcClient.projects.clone.mutate({ id: current.id, name }),
      );
    },
    openFolder: () => void openProjectFolder(qc, tx, setProject),
    dialog: <NameDialog state={state} onClose={() => setState(null)} />,
  };
}
