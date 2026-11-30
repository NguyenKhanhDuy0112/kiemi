import { EmptyState } from '@renderer/components/empty-state';
import { NameDialog, type NameDialogState } from '@renderer/components/name-dialog';
import { Button } from '@renderer/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@renderer/components/ui/dialog';
import { Input } from '@renderer/components/ui/input';
import { Skeleton } from '@renderer/components/ui/skeleton';
import { EditorScreen } from '@renderer/features/editor/editor-screen';
import { errorMessage } from '@renderer/lib/errors';
import { useAppStore } from '@renderer/lib/store';
import { trpc, trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  Boxes,
  Copy,
  FilePlus2,
  FileText,
  Folder,
  FolderPlus,
  Pencil,
  Play,
  Search,
  Tag,
  Trash2,
  Video,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useOpenSamples } from '../onboarding/onboarding';
import { useProjectActions } from '../projects/project-actions';
import { useStartRun } from '../run/run-dialog';
import { CreateMenu } from './create-menu';
import { useImportFile } from './import-file';
import type { MenuEntry } from './row-menu';
import { type DragRef, type DropRef, TestTable } from './test-table';
import { expand, pathTo } from './tree-reveal';
import { buildRows, foldText, type TreeRow } from './tree-rows';

interface FolderNode {
  id: string;
  name: string;
  parentId: string | null;
  productId: string | null;
}

interface ProductNode {
  id: string;
  name: string;
  version: number;
}

/** Tests view: list (S-01) or, when a test is open, the editor. */
export function TestsScreen() {
  const openTestId = useAppStore((s) => s.openTestId);
  return openTestId ? <EditorScreen testId={openTestId} /> : <TestTree />;
}

function useInvalidate() {
  const qc = useQueryClient();
  const projectId = useAppStore((s) => s.projectId);
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: trpc.testCases.list.queryKey() }),
      qc.invalidateQueries({
        queryKey: trpc.folders.list.queryKey({ projectId: projectId ?? '' }),
      }),
      qc.invalidateQueries({ queryKey: trpc.suites.list.queryKey({ projectId: projectId ?? '' }) }),
      qc.invalidateQueries({
        queryKey: trpc.products.list.queryKey({ projectId: projectId ?? '' }),
      }),
    ]);
}

/** Project → folders → tests / suites, with search, tags and quick actions (S-01). */
export function TestTree() {
  const tx = useTx();
  const projectId = useAppStore((s) => s.projectId) ?? '';
  const openTest = useAppStore((s) => s.openTest);
  const invalidate = useInvalidate();
  const [query, setQuery] = useState('');
  const [dialog, setDialog] = useState<NameDialogState | null>(null);
  const [confirm, setConfirm] = useState<{
    title: string;
    name: string;
    run: () => Promise<void>;
  } | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [renamingKey, setRenamingKey] = useState<string | null>(null);
  const startRun = useStartRun();
  const openSamples = useOpenSamples();
  const importer = useImportFile();
  const projectActions = useProjectActions();

  const tests = useQuery({
    ...trpc.testCases.list.queryOptions({ projectId }),
    enabled: !!projectId,
  });
  const folders = useQuery({
    ...trpc.folders.list.queryOptions({ projectId }),
    enabled: !!projectId,
  });
  const products = useQuery({
    ...trpc.products.list.queryOptions({ projectId }),
    enabled: !!projectId,
  });
  const lastResults = useQuery({
    ...trpc.runs.lastResults.queryOptions({ projectId }),
    enabled: !!projectId,
  });
  const results = useMemo(
    () =>
      new Map((lastResults.data ?? []).map((r) => [r.testCaseId, { status: r.status, at: r.at }])),
    [lastResults.data],
  );
  const productList: ProductNode[] = products.data ?? [];
  const firstProductId = productList[0]?.id ?? null;
  const createTest = useMutation(trpc.testCases.create.mutationOptions());
  const createFolder = useMutation(trpc.folders.create.mutationOptions());
  const createSuite = useMutation(trpc.suites.create.mutationOptions());

  const run = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await invalidate();
    } catch (err) {
      toast.error(errorMessage(err, tx));
    }
  };

  /** A new item must be on screen: open its parents and drop a search that would hide it [U-21]. */
  const reveal = (folderId: string | null, productId: string | null) => {
    setQuery('');
    setCollapsed((c) => expand(c, pathTo(folders.data ?? [], folderId, productId)));
  };

  const newTest = (folderId: string | null = null, productId = firstProductId) =>
    setDialog({
      title: tx('ui.tree.newTest'),
      initial: tx('ui.tree.defaultTestName'),
      onSubmit: (name) =>
        run(async () => {
          const t = await createTest.mutateAsync({ projectId, productId, folderId, name });
          reveal(folderId, productId);
          openTest(t.id);
        }),
    });
  /** "Ghi test": name it, and the recording starts as soon as the Studio opens [K-06]. */
  const recordTest = (folderId: string | null = null, productId = firstProductId) =>
    setDialog({
      title: tx('ui.tree.recordTest'),
      initial: tx('ui.tree.defaultTestName'),
      onSubmit: (name) =>
        run(async () => {
          const t = await createTest.mutateAsync({ projectId, productId, folderId, name });
          reveal(folderId, productId);
          // An empty address = the environment's own.
          useAppStore.getState().setPendingRecord({ testId: t.id, url: '' });
          openTest(t.id);
        }),
    });
  const newFolder = (parentId: string | null = null, productId = firstProductId) =>
    setDialog({
      title: tx('ui.tree.newFolder'),
      initial: tx('ui.tree.defaultFolderName'),
      onSubmit: (name) =>
        run(async () => {
          await createFolder.mutateAsync({ projectId, productId, parentId, name });
          reveal(parentId, productId);
        }),
    });
  const newProduct = () =>
    setDialog({
      title: tx('ui.product.newProduct'),
      initial: tx('ui.product.defaultName'),
      onSubmit: (name) => run(() => trpcClient.products.create.mutate({ projectId, name })),
    });
  const newSuite = () =>
    setDialog({
      title: tx('ui.tree.newSuite'),
      initial: tx('ui.tree.defaultSuiteName'),
      onSubmit: (name) => run(() => createSuite.mutateAsync({ projectId, name })),
    });

  // ⌘N = new test, ⌘⇧N = new folder, while no field has the focus [U-23].
  const shortcut = useRef<(e: KeyboardEvent) => void>(() => undefined);
  shortcut.current = (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'n') return;
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    e.preventDefault();
    if (e.shiftKey) newFolder();
    else newTest();
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => shortcut.current(e);
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  const q = foldText(query.trim());
  const folderList: FolderNode[] = folders.data ?? [];
  const rows = useMemo(
    () =>
      buildRows({
        products: productList,
        folders: folderList,
        tests: tests.data ?? [],
        collapsed,
        query: q,
        results,
      }),
    [productList, folderList, tests.data, collapsed, q, results],
  );
  const hasTestRow = rows.some((r) => r.kind === 'test');
  const toggle = (id: string) =>
    setCollapsed((c) => {
      const n = new Set(c);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const deleteTest = (t: { id: string; name: string }) =>
    run(async () => {
      await trpcClient.testCases.remove.mutate({ id: t.id });
      toast(tx('ui.actions.deleted', { name: t.name }), {
        action: {
          label: tx('common.undo'),
          onClick: () => void run(() => trpcClient.testCases.restore.mutate({ id: t.id })),
        },
      });
    });

  /** In-place rename [U-21]: a test renames its document, a folder / product its record. */
  const renameRow = (row: TreeRow, name: string) => {
    setRenamingKey(null);
    void run(async () => {
      if (row.kind === 'test') {
        const doc = await trpcClient.testCases.get.query({ id: row.id });
        await trpcClient.testCases.save.mutate({
          id: row.id,
          version: doc.version,
          content: { ...doc.content, name },
        });
      } else if (row.kind === 'folder') {
        const f = await trpcClient.folders.list.query({ projectId });
        const cur = f.find((x) => x.id === row.id);
        if (cur) await trpcClient.folders.rename.mutate({ id: row.id, name, version: cur.version });
      } else {
        const p = productList.find((x) => x.id === row.id);
        if (p)
          await trpcClient.products.update.mutate({
            id: p.id,
            version: p.version,
            patch: { name },
          });
      }
    });
  };

  const editTags = (t: { id: string; name: string; tags: string[] }) =>
    setDialog({
      title: tx('ui.tree.editTags'),
      initial: t.name,
      tags: t.tags,
      onSubmit: (name, tags) =>
        run(async () => {
          const doc = await trpcClient.testCases.get.query({ id: t.id });
          await trpcClient.testCases.save.mutate({
            id: t.id,
            version: doc.version,
            content: { ...doc.content, name, tags },
          });
        }),
    });

  const moveRow = (drag: DragRef, target: DropRef) => {
    const folderId = target.kind === 'folder' ? target.id : null;
    void run(async () => {
      if (drag.kind === 'test')
        await trpcClient.testCases.move.mutate({
          id: drag.id,
          folderId,
          productId: target.productId,
        });
      else
        await trpcClient.folders.move.mutate({
          id: drag.id,
          parentId: folderId,
          productId: target.productId,
        });
      // The drop target must be on screen so the moved row is visible.
      setCollapsed((c) => expand(c, [target.id, target.productId]));
    });
  };

  const menuFor = (row: TreeRow): MenuEntry[] => {
    const rename: MenuEntry = {
      kind: 'item',
      label: tx('ui.actions.rename'),
      icon: <Pencil />,
      run: () => setRenamingKey(`${row.kind}:${row.id}`),
    };
    if (row.kind === 'test') {
      const moveItems: MenuEntry[] = [
        ...(productList.length > 1
          ? productList.map(
              (p): MenuEntry => ({
                kind: 'item',
                label: tx('ui.product.rootOf', { name: p.name }),
                icon: <Boxes />,
                run: () =>
                  void run(() =>
                    trpcClient.testCases.move.mutate({
                      id: row.id,
                      folderId: null,
                      productId: p.id,
                    }),
                  ),
              }),
            )
          : [
              {
                kind: 'item',
                label: tx('ui.tree.root'),
                icon: <Boxes />,
                run: () =>
                  void run(() => trpcClient.testCases.move.mutate({ id: row.id, folderId: null })),
              } satisfies MenuEntry,
            ]),
        ...folderList.map(
          (f): MenuEntry => ({
            kind: 'item',
            label: f.name,
            icon: <Folder />,
            run: () =>
              void run(() => trpcClient.testCases.move.mutate({ id: row.id, folderId: f.id })),
          }),
        ),
      ];
      return [
        {
          kind: 'item',
          label: tx('ui.tree.open'),
          icon: <FileText />,
          run: () => openTest(row.id),
        },
        {
          kind: 'item',
          label: tx('ui.tree.runOne'),
          icon: <Play />,
          run: () => void startRun({ kind: 'test', testCaseId: row.id }),
        },
        { kind: 'separator' },
        rename,
        {
          kind: 'item',
          label: tx('ui.tree.editTags'),
          icon: <Tag />,
          run: () => editTags(row),
        },
        {
          kind: 'item',
          label: tx('ui.actions.duplicate'),
          icon: <Copy />,
          run: () => void run(() => trpcClient.testCases.duplicate.mutate({ id: row.id })),
        },
        { kind: 'sub', label: tx('ui.tree.moveTo'), icon: <Folder />, items: moveItems },
        { kind: 'separator' },
        {
          kind: 'item',
          label: tx('ui.actions.delete'),
          icon: <Trash2 />,
          destructive: true,
          run: () => void deleteTest(row),
        },
      ];
    }
    const productId = row.kind === 'product' ? row.id : row.productId;
    const parentId = row.kind === 'folder' ? row.id : null;
    const lastProduct = row.kind === 'product' && productList.length <= 1;
    return [
      {
        kind: 'item',
        label: tx('ui.tree.newTest'),
        icon: <FilePlus2 />,
        run: () => newTest(parentId, productId),
      },
      {
        kind: 'item',
        label: tx('ui.tree.newFolder'),
        icon: <FolderPlus />,
        run: () => newFolder(parentId, productId),
      },
      { kind: 'separator' },
      rename,
      {
        kind: 'item',
        label: tx('ui.actions.delete'),
        icon: <Trash2 />,
        destructive: true,
        disabled: lastProduct,
        ...(lastProduct ? { hint: tx('ui.product.lastProduct') } : {}),
        run: () =>
          setConfirm({
            title: tx('ui.actions.delete'),
            name: row.name,
            run: () =>
              run(() =>
                row.kind === 'folder'
                  ? trpcClient.folders.remove.mutate({ id: row.id })
                  : trpcClient.products.remove.mutate({ id: row.id }),
              ),
          }),
      },
    ];
  };

  const loading = tests.isPending || folders.isPending || products.isPending;
  const empty =
    !loading &&
    (tests.data?.length ?? 0) === 0 &&
    folderList.length === 0 &&
    productList.length <= 1;

  const testTable = (
    <TestTable
      rows={rows}
      folders={folderList}
      selectedKey={selectedKey}
      renamingKey={renamingKey}
      onSelect={setSelectedKey}
      onToggle={toggle}
      onOpenTest={openTest}
      onNewTest={(r) =>
        newTest(r.kind === 'folder' ? r.id : null, r.kind === 'folder' ? r.productId : r.id)
      }
      onNewFolder={(r) =>
        newFolder(r.kind === 'folder' ? r.id : null, r.kind === 'folder' ? r.productId : r.id)
      }
      onRename={renameRow}
      onCancelRename={() => setRenamingKey(null)}
      onStartRename={(r) => setRenamingKey(`${r.kind}:${r.id}`)}
      menuFor={menuFor}
      onMove={moveRow}
    />
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
        <div className="relative w-72">
          <Search
            className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground"
            aria-hidden
          />
          <Input
            className="pl-8"
            placeholder={tx('ui.tree.searchPlaceholder')}
            aria-label={tx('ui.actions.search')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="ml-auto flex gap-2">
          <CreateMenu
            a={{
              newTest: () => newTest(),
              newFolder: () => newFolder(),
              newProduct,
              newSuite,
              fromDescription: () => useAppStore.getState().setAiOpen(true),
              fromForm: () => useAppStore.getState().openLibrary('forms'),
              permissionTest: () => useAppStore.getState().openSettings('project'),
              importFile: importer.pick,
              templates: projectActions.templates,
              fromTemplate: projectActions.fromTemplate,
              cloneProject: projectActions.cloneCurrent,
              openFolder: projectActions.openFolder,
              openSamples: () => void run(openSamples),
            }}
          />
          {/* The empty state has its own main button [U-23]. */}
          <Button size="sm" variant={empty ? 'outline' : 'default'} onClick={() => recordTest()}>
            <Video /> {tx('ui.tree.recordTest')}
          </Button>
        </div>
      </header>
      {loading ? (
        <div className="flex flex-col gap-2 p-4" aria-busy="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      ) : empty ? (
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Keep the product row on screen: a single empty product must not look deleted. */}
          <div className="px-3 pt-3">{testTable}</div>
          <EmptyState
            icon={FileText}
            title={tx('ui.tree.emptyTitle')}
            text={tx('ui.tree.emptyText')}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button onClick={() => recordTest()}>
                  <Video /> {tx('ui.tree.recordTest')}
                </Button>
                <Button variant="outline" onClick={() => newTest()}>
                  <FilePlus2 /> {tx('ui.tree.emptyAction')}
                </Button>
                <Button variant="outline" onClick={() => void run(openSamples)}>
                  <BookOpen /> {tx('ui.onboarding.sampleAction')}
                </Button>
              </div>
            }
          />
        </div>
      ) : (
        <div className="flex-1 overflow-auto p-3">
          {testTable}
          {q && !hasTestRow && (
            <p className="p-4 text-sm text-muted-foreground">{tx('ui.tree.noMatch', { query })}</p>
          )}
        </div>
      )}
      <NameDialog state={dialog} onClose={() => setDialog(null)} />
      {importer.input}
      {projectActions.dialog}
      <Dialog open={confirm !== null} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{confirm?.title}</DialogTitle>
            <DialogDescription>
              {tx('ui.actions.deleteConfirm', { name: confirm?.name ?? '' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirm(null)}>
              {tx('common.cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                await confirm?.run();
                setConfirm(null);
              }}
            >
              {tx('ui.actions.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
