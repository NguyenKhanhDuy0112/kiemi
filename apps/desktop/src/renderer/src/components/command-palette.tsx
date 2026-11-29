import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@renderer/components/ui/command';
import { toggleAssistant } from '@renderer/features/ai/open-assistant';
import { LIBRARY_TABS } from '@renderer/features/library/library-tabs';
import { PLANNING_TABS } from '@renderer/features/planning/planning-tabs';
import { RESULTS_TABS } from '@renderer/features/results/results-tabs';
import { SETTINGS_TABS } from '@renderer/features/settings/settings-tabs';
import { orderProjects } from '@renderer/lib/recent-projects';
import { useAppStore } from '@renderer/lib/store';
import { trpc, trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BarChart3,
  CalendarCheck,
  Crosshair,
  FilePlus2,
  FileText,
  FolderKanban,
  FolderPlus,
  Globe,
  Layers,
  Library,
  Moon,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useEffect } from 'react';

/** Ctrl/⌘ K: find a test, create one, jump to a screen (U-10). */
export function CommandPalette() {
  const tx = useTx();
  const qc = useQueryClient();
  const open = useAppStore((s) => s.paletteOpen);
  const setOpen = useAppStore((s) => s.setPaletteOpen);
  const projectId = useAppStore((s) => s.projectId) ?? '';
  const openTest = useAppStore((s) => s.openTest);
  const setView = useAppStore((s) => s.setView);
  const theme = useAppStore((s) => s.theme);
  const setThemeChoice = useAppStore((s) => s.setThemeChoice);
  const setProject = useAppStore((s) => s.setProject);
  const prefs = useAppStore((s) => s.projectPrefs);
  // Names of the whole workspace, filtered as you type [O-08].
  const index = useQuery({ ...trpc.search.index.queryOptions(), enabled: open }).data;
  const projects = orderProjects(index?.projects ?? [], prefs);
  const other = (pid: string | null) => (pid && pid !== projectId ? pid : null);
  const st = useAppStore.getState;
  /** Every screen and tab, reachable by name [U-20, U-10]. */
  const screens: { key: string; label: string; icon: typeof Library; open: () => void }[] = [
    ...RESULTS_TABS.map((t) => ({
      key: `results.${t}`,
      label: `${tx('ui.nav.results')} → ${tx(`ui.results.tab.${t}`)}`,
      icon: BarChart3,
      open: () => st().openResults(t),
    })),
    ...PLANNING_TABS.map((t) => ({
      key: `planning.${t}`,
      label: `${tx('ui.nav.planning')} → ${tx(`ui.planning.tab.${t}`)}`,
      icon: CalendarCheck,
      open: () => st().openPlanning(t),
    })),
    ...LIBRARY_TABS.map((t) => ({
      key: `library.${t}`,
      label: `${tx('ui.nav.library')} → ${tx(`ui.library.tab.${t}`)}`,
      icon: Library,
      open: () => st().openLibrary(t),
    })),
    ...SETTINGS_TABS.map((t) => ({
      key: `settings.${t}`,
      label: `${tx('ui.nav.settings')} → ${tx(`ui.settingsScreen.tab.${t}`)}`,
      icon: t === 'env' ? Globe : Settings,
      open: () => st().openSettings(t),
    })),
    {
      key: 'permissions',
      label: tx('ui.nav.permissions'),
      icon: ShieldCheck,
      open: () => st().openSettings('project'),
    },
  ];
  const where = (name: string | null) => (name ? <CommandShortcut>{name}</CommandShortcut> : null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!useAppStore.getState().paletteOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  const go = (fn: () => void | Promise<void>) => {
    setOpen(false);
    void fn();
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title={tx('ui.palette.hint')}
      description={tx('ui.palette.placeholder')}
    >
      <CommandInput placeholder={tx('ui.palette.placeholder')} />
      <CommandList>
        <CommandEmpty>{tx('ui.palette.empty')}</CommandEmpty>
        <CommandGroup heading={tx('ui.palette.commands')}>
          <CommandItem
            onSelect={() =>
              go(async () => {
                const t = await trpcClient.testCases.create.mutate({
                  projectId,
                  name: tx('ui.tree.defaultTestName'),
                });
                await qc.invalidateQueries({ queryKey: trpc.testCases.list.queryKey() });
                openTest(t.id);
              })
            }
          >
            <FilePlus2 /> {tx('ui.palette.newTest')}
          </CommandItem>
          <CommandItem
            onSelect={() =>
              go(async () => {
                await trpcClient.folders.create.mutate({
                  projectId,
                  name: tx('ui.tree.defaultFolderName'),
                });
                await qc.invalidateQueries({ queryKey: trpc.folders.list.queryKey({ projectId }) });
                setView('tests');
              })
            }
          >
            <FolderPlus /> {tx('ui.palette.newFolder')}
          </CommandItem>
          <CommandItem onSelect={() => go(toggleAssistant)}>
            <Sparkles /> {tx('ui.palette.assistant')}
            <CommandShortcut>⌘J</CommandShortcut>
          </CommandItem>
          {screens.map((sc) => (
            <CommandItem key={sc.key} value={`${sc.label} ${sc.key}`} onSelect={() => go(sc.open)}>
              <sc.icon /> {sc.label}
            </CommandItem>
          ))}
          <CommandItem
            onSelect={() => go(() => setThemeChoice(theme === 'dark' ? 'light' : 'dark'))}
          >
            <Moon /> {tx('ui.palette.toggleTheme')}
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading={tx('ui.palette.projects')}>
          {projects.map((p) => (
            <CommandItem
              key={p.id}
              value={`${tx('ui.palette.project')} ${p.name} ${p.id}`}
              onSelect={() => go(() => setProject(p.id))}
            >
              <FolderKanban /> {p.name}
              {p.id === projectId && <CommandShortcut>{tx('ui.palette.current')}</CommandShortcut>}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading={tx('ui.palette.tests')}>
          {(index?.tests ?? []).map((t) => (
            <CommandItem
              key={t.id}
              value={`${t.name} ${t.tags.join(' ')} ${t.projectName} ${t.id}`}
              onSelect={() =>
                go(() => {
                  if (other(t.projectId)) setProject(t.projectId);
                  openTest(t.id);
                })
              }
            >
              <FileText /> {t.name}
              {where(other(t.projectId) ? t.projectName : null)}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading={tx('ui.palette.elements')}>
          {(index?.elements ?? []).map((e) => (
            <CommandItem
              key={e.id}
              value={`${tx('ui.palette.element')} ${e.name} ${e.projectName} ${e.id}`}
              onSelect={() =>
                go(() => {
                  if (other(e.projectId)) setProject(e.projectId);
                  useAppStore.getState().openLibrary('elements');
                })
              }
            >
              <Crosshair /> {e.name}
              {where(e.projectName)}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading={tx('ui.palette.sharedSteps')}>
          {(index?.sharedSteps ?? []).map((s) => (
            <CommandItem
              key={s.id}
              value={`${tx('ui.palette.step')} ${s.name} ${s.projectName ?? ''} ${s.id}`}
              onSelect={() =>
                go(() => {
                  if (other(s.projectId)) setProject(s.projectId as string);
                  useAppStore.getState().openLibrary('elements');
                })
              }
            >
              <Layers /> {s.name}
              {where(s.projectName ?? tx('ui.palette.library'))}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
