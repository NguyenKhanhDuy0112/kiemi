import { fileToBase64 } from '@renderer/features/editor/editor-tabs';
import { errorMessage } from '@renderer/lib/errors';
import { useAppStore } from '@renderer/lib/store';
import { trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useRef } from 'react';
import { toast } from 'sonner';

/**
 * "Nhập file test…" [J-03]: a `.kiemi.json` becomes a test in the open project,
 * a `.zip` exported by Kiemi becomes a new project.
 */
export function useImportFile(): { pick(): void; input: ReactNode } {
  const tx = useTx();
  const qc = useQueryClient();
  const ref = useRef<HTMLInputElement>(null);

  const onFile = async (file: File) => {
    const { projectId, setProject, openTest } = useAppStore.getState();
    try {
      const isZip = /\.zip$/i.test(file.name);
      const report =
        isZip || !projectId
          ? await trpcClient.io.importBundle.mutate({ data: await fileToBase64(file) })
          : await trpcClient.io.importTest.mutate({
              projectId,
              folderId: null,
              text: await file.text(),
            });
      await qc.invalidateQueries();
      toast.success(tx('ui.tree.create.imported', { count: report.testCaseIds.length }));
      if (report.missingSharedSteps.length > 0)
        toast.warning(
          tx('ui.tree.create.missingShared', { count: report.missingSharedSteps.length }),
        );
      if (report.missingSecrets.length > 0)
        toast.warning(
          tx('ui.tree.create.missingSecrets', {
            names: report.missingSecrets.flatMap((m) => m.names).join(', '),
          }),
        );
      if (isZip || report.projectId !== projectId) setProject(report.projectId);
      else if (report.testCaseIds.length === 1 && report.testCaseIds[0])
        openTest(report.testCaseIds[0]);
    } catch (err) {
      toast.error(errorMessage(err, tx));
    }
  };

  return {
    pick: () => ref.current?.click(),
    input: (
      <input
        ref={ref}
        type="file"
        accept=".json,.zip"
        className="hidden"
        data-testid="import-file-input"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void onFile(file);
        }}
      />
    ),
  };
}
