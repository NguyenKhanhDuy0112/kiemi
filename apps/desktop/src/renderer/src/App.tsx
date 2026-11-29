import { AppSidebar } from '@renderer/components/app-sidebar';
import { CommandPalette } from '@renderer/components/command-palette';
import { TopBar } from '@renderer/components/top-bar';
import { SidebarInset, SidebarProvider } from '@renderer/components/ui/sidebar';
import { Skeleton } from '@renderer/components/ui/skeleton';
import { Toaster } from '@renderer/components/ui/sonner';
import { TooltipProvider } from '@renderer/components/ui/tooltip';
import { ChatPanel } from '@renderer/features/ai/chat-panel';
import { toggleAssistant } from '@renderer/features/ai/open-assistant';
import { WelcomeDialog } from '@renderer/features/onboarding/welcome-dialog';
import { ProtectedConfirmDialog } from '@renderer/features/run/confirm-protected';
import { TestsScreen } from '@renderer/features/tests/tests-screen';
import { useSidebarOpen } from '@renderer/hooks/use-sidebar-open';
import { useT } from '@renderer/i18n/use-t';
import { applyReduceMotion } from '@renderer/lib/motion';
import { hideSplash } from '@renderer/lib/splash';
import { useAppStore, watchSystemTheme } from '@renderer/lib/store';
import { useInStudio } from '@renderer/lib/studio';
import { trpc } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery } from '@tanstack/react-query';
import { lazy, Suspense, useEffect } from 'react';

/** Secondary screens load on first use: less code to parse at start-up (N-05). */
const ElementsScreen = lazy(() =>
  import('@renderer/features/elements/elements-screen').then((m) => ({
    default: m.ElementsScreen,
  })),
);
const EnvironmentsScreen = lazy(() =>
  import('@renderer/features/environments/environments-screen').then((m) => ({
    default: m.EnvironmentsScreen,
  })),
);
const CoverageScreen = lazy(() =>
  import('@renderer/features/test-coverage/coverage-screen').then((m) => ({
    default: m.CoverageScreen,
  })),
);
const ManualScreen = lazy(() =>
  import('@renderer/features/manual/manual-screen').then((m) => ({
    default: m.ManualScreen,
  })),
);
const DashboardScreen = lazy(() =>
  import('@renderer/features/dashboard/dashboard-screen').then((m) => ({
    default: m.DashboardScreen,
  })),
);
const PlansScreen = lazy(() =>
  import('@renderer/features/plans/plans-screen').then((m) => ({
    default: m.PlansScreen,
  })),
);
const PermissionsScreen = lazy(() =>
  import('@renderer/features/permissions/permissions-screen').then((m) => ({
    default: m.PermissionsScreen,
  })),
);
const ResultsScreen = lazy(() =>
  import('./features/results/results-screen').then((m) => ({ default: m.ResultsScreen })),
);
const PlanningScreen = lazy(() =>
  import('./features/planning/planning-screen').then((m) => ({ default: m.PlanningScreen })),
);
const LibraryScreen = lazy(() =>
  import('@renderer/features/library/library-screen').then((m) => ({
    default: m.LibraryScreen,
  })),
);
const FormulasScreen = lazy(() =>
  import('@renderer/features/formulas/formulas-screen').then((m) => ({
    default: m.FormulasScreen,
  })),
);
const FormsScreen = lazy(() =>
  import('@renderer/features/forms/forms-screen').then((m) => ({ default: m.FormsScreen })),
);
const HistoryScreen = lazy(() =>
  import('@renderer/features/history/history-screen').then((m) => ({ default: m.HistoryScreen })),
);
const RunScreen = lazy(() =>
  import('@renderer/features/run/run-screen').then((m) => ({ default: m.RunScreen })),
);
const SettingsScreen = lazy(() =>
  import('@renderer/features/settings/settings-screen').then((m) => ({
    default: m.SettingsScreen,
  })),
);
/** Shown for the split second a screen's code loads (U-09). */
function ScreenSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-3 p-4" aria-busy="true">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-4 w-full max-w-xl" />
      <Skeleton className="h-4 w-full max-w-lg" />
    </div>
  );
}

/** App shell (U-01): sidebar · main area · detail panel (inside screens). */
export function App() {
  const tx = useTx();
  const { language, setLanguage } = useT();
  const info = useQuery(trpc.app.info.queryOptions());
  const settings = useQuery(trpc.system.settings.queryOptions());
  const view = useAppStore((s) => s.view);
  const openRunId = useAppStore((s) => s.openRunId);
  const projectId = useAppStore((s) => s.projectId);
  const setProject = useAppStore((s) => s.setProject);
  const aiOpen = useAppStore((s) => s.aiOpen);
  const [sidebarOpen, setSidebarOpen] = useSidebarOpen();
  const inStudio = useInStudio();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        toggleAssistant();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => watchSystemTheme(), []);
  const reduceMotion = settings.data?.reduceMotion;
  useEffect(() => {
    if (reduceMotion !== undefined) applyReduceMotion(reduceMotion);
  }, [reduceMotion]);
  // Launch splash [U-18]: gone as soon as settings are known; first launch waves hello first.
  const settingsReady = settings.isSuccess || settings.isError;
  const firstRun = settings.data ? !settings.data.onboardingDone : false;
  useEffect(() => {
    if (settingsReady) void hideSplash({ firstRun, hello: tx('ui.splash.hello') });
  }, [settingsReady, firstRun, tx]);
  // First load: the default project, and the saved language/theme (S-07).
  useEffect(() => {
    if (!projectId && info.data?.defaultProjectId) setProject(info.data.defaultProjectId);
  }, [info.data, projectId, setProject]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: apply stored settings only when they change, not on every language switch.
  useEffect(() => {
    if (!settings.data) return;
    useAppStore.getState().setThemeChoice(settings.data.theme);
    if (settings.data.language !== language) void setLanguage(settings.data.language);
  }, [settings.data?.theme, settings.data?.language]);

  return (
    <TooltipProvider delayDuration={300}>
      {/* The Studio keeps the sidebar as an icon rail and brings its own top bar [K-06]. */}
      <SidebarProvider
        className="h-screen"
        open={!inStudio && sidebarOpen}
        onOpenChange={inStudio ? () => undefined : setSidebarOpen}
      >
        <AppSidebar />
        <SidebarInset className="flex min-h-0 min-w-0 flex-col">
          {!inStudio && <TopBar />}
          <Suspense fallback={<ScreenSkeleton />}>
            {projectId && openRunId ? (
              <main
                key={`run-${openRunId}`}
                className="screen-enter flex min-h-0 min-w-0 flex-1 flex-col"
              >
                <RunScreen key={openRunId} runId={openRunId} />
              </main>
            ) : projectId ? (
              <main key={view} className="screen-enter flex min-h-0 min-w-0 flex-1 flex-col">
                {view === 'tests' && <TestsScreen />}
                {view === 'environments' && <EnvironmentsScreen />}
                {view === 'forms' && <FormsScreen />}
                {view === 'coverage' && <CoverageScreen />}
                {view === 'formulas' && <FormulasScreen />}
                {view === 'manual' && <ManualScreen />}
                {view === 'dashboard' && <DashboardScreen />}
                {view === 'plans' && <PlansScreen />}
                {view === 'permissions' && <PermissionsScreen />}
                {view === 'elements' && <ElementsScreen />}
                {view === 'library' && <LibraryScreen />}
                {view === 'settings' && <SettingsScreen />}
                {view === 'history' && <HistoryScreen />}
                {view === 'results' && <ResultsScreen />}
                {view === 'planning' && <PlanningScreen />}
              </main>
            ) : null}
          </Suspense>
        </SidebarInset>
        {projectId && aiOpen && !inStudio && <ChatPanel />}
        <CommandPalette />
        <WelcomeDialog />
        <ProtectedConfirmDialog />
        <Toaster position="bottom-right" />
      </SidebarProvider>
    </TooltipProvider>
  );
}
