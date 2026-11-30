import { SUPPORTED_LANGUAGES } from '@kiemi/shared';
import { TabbedPage } from '@renderer/components/tabbed-page';
import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import { Label } from '@renderer/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@renderer/components/ui/select';
import { Switch } from '@renderer/components/ui/switch';
import { useT } from '@renderer/i18n/use-t';
import { downloadBase64 } from '@renderer/lib/download';
import { errorMessage } from '@renderer/lib/errors';
import { type ThemeChoice, useAppStore } from '@renderer/lib/store';
import { trpc, trpcClient } from '@renderer/lib/trpc';
import { useTx } from '@renderer/lib/tx';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  Download,
  FolderOpen,
  FolderSearch,
  GraduationCap,
  Loader2,
  Pencil,
  Trash2,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { toast } from 'sonner';
import { AiSection } from '../ai/ai-section';
import { EnvironmentsScreen } from '../environments/environments-screen';
import { NotifySection } from '../notify/notify-section';
import { useOpenSamples, useSaveSettings } from '../onboarding/onboarding';
import { PermissionsScreen } from '../permissions/permissions-screen';
import { useProjectActions } from '../projects/project-actions';
import { UpdateSection } from '../update/update-section';
import { SETTINGS_TABS } from './settings-tabs';

type SettingsPatch = Parameters<typeof trpcClient.system.updateSettings.mutate>[0];

/** Settings (S-07, U-20): six groups, one tab each. */
export function SettingsScreen() {
  const tx = useTx();
  const tab = useAppStore((s) => s.settingsTab);
  const setTab = useAppStore((s) => s.setSettingsTab);
  return (
    <TabbedPage
      testId="settings-screen"
      title={tx('ui.nav.settings')}
      tabsLabel={tx('ui.settingsScreen.tabs')}
      tabs={SETTINGS_TABS.map((key) => ({ key, label: tx(`ui.settingsScreen.tab.${key}`) }))}
      value={tab}
      onChange={setTab}
    >
      {tab === 'env' && <EnvironmentsScreen />}
      {tab === 'project' && (
        <div className="flex min-h-0 flex-1 flex-col overflow-auto">
          {/* shrink-0: the project card must not be squeezed under the permissions block. */}
          <div className="shrink-0">
            <Page>
              <ProjectSection />
            </Page>
          </div>
          <div className="flex min-h-[36rem] flex-col border-t" data-testid="permissions-section">
            <PermissionsScreen />
          </div>
        </div>
      )}
      {tab === 'notify' && (
        <Page>
          <NotifySection />
        </Page>
      )}
      {tab === 'ai' && (
        <Page>
          <AiSection />
        </Page>
      )}
      {tab === 'general' && <GeneralTab />}
      {tab === 'app' && <AppTab />}
    </TabbedPage>
  );
}

function Page({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 overflow-auto p-6">{children}</div>
  );
}

/** Saves a settings patch and refreshes the cached copy. */
function useSettingsSave() {
  const tx = useTx();
  const { setLanguage } = useT();
  const qc = useQueryClient();
  const setThemeChoice = useAppStore((s) => s.setThemeChoice);
  return async (patch: SettingsPatch) => {
    try {
      const next = await trpcClient.system.updateSettings.mutate(patch);
      qc.setQueryData(trpc.system.settings.queryKey(), next);
      if (patch.language) await setLanguage(patch.language);
      if (patch.theme) setThemeChoice(patch.theme);
      toast.success(tx('ui.settingsScreen.saved'));
    } catch (err) {
      toast.error(errorMessage(err, tx));
    }
  };
}

/** "Chung": language, theme, browser, timeout, results folder. */
function GeneralTab() {
  const tx = useTx();
  const save = useSettingsSave();
  const settings = useQuery(trpc.system.settings.queryOptions());
  const browsers = useQuery(trpc.system.browsers.queryOptions());
  const s = settings.data;
  if (!s) return null;
  const installed = new Set(browsers.data ?? []);

  return (
    <Page>
      <section className="flex flex-col gap-4 rounded-lg border p-4">
        <h2 className="text-sm font-semibold">{tx('ui.settingsScreen.appearance')}</h2>
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="set-lang">{tx('settings.language')}</Label>
          <Select
            value={s.language}
            onValueChange={(language) => void save({ language: language as 'vi' | 'en' })}
          >
            <SelectTrigger id="set-lang" className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SUPPORTED_LANGUAGES.map((l) => (
                <SelectItem key={l} value={l}>
                  {tx(`settings.languages.${l}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="set-theme">{tx('ui.settingsScreen.themeLabel')}</Label>
          <Select
            value={s.theme}
            onValueChange={(theme) => void save({ theme: theme as ThemeChoice })}
          >
            <SelectTrigger id="set-theme" className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(['light', 'dark', 'system'] as const).map((t) => (
                <SelectItem key={t} value={t}>
                  {tx(`ui.settingsScreen.theme.${t}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-lg border p-4">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="set-browser">{tx('ui.settingsScreen.browser')}</Label>
          <Select
            value={s.browser}
            onValueChange={(browser) => void save({ browser: browser as SettingsPatch['browser'] })}
          >
            <SelectTrigger id="set-browser" className="w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">{tx('ui.settingsScreen.browserAuto')}</SelectItem>
              {(['msedge', 'chrome'] as const).map((b) => (
                <SelectItem key={b} value={b} disabled={!installed.has(b)}>
                  {b === 'msedge' ? 'Microsoft Edge' : 'Google Chrome'}
                  {!installed.has(b) && ` (${tx('ui.settingsScreen.notInstalled')})`}
                </SelectItem>
              ))}
              <SelectItem value="chromium">Chromium</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="set-headless">{tx('ui.settingsScreen.headless')}</Label>
          <Switch
            id="set-headless"
            checked={s.headless}
            onCheckedChange={(headless) => void save({ headless })}
          />
        </div>
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="set-timeout">{tx('ui.settingsScreen.timeout')}</Label>
          <Input
            id="set-timeout"
            type="number"
            min={1}
            max={600}
            className="w-28"
            defaultValue={s.defaultTimeoutSec}
            onBlur={(e) => {
              const v = Number(e.target.value);
              if (v !== s.defaultTimeoutSec && v >= 1 && v <= 600)
                void save({ defaultTimeoutSec: Math.round(v) });
            }}
          />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="set-advanced">{tx('ui.advanced.setting')}</Label>
            <p id="set-advanced-hint" className="text-xs text-muted-foreground">
              {tx('ui.advanced.settingHint')}
            </p>
          </div>
          <Switch
            id="set-advanced"
            aria-describedby="set-advanced-hint"
            checked={s.advancedMode}
            onCheckedChange={(advancedMode) => void save({ advancedMode })}
          />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="set-motion">{tx('ui.motion.setting')}</Label>
            <p id="set-motion-hint" className="text-xs text-muted-foreground">
              {tx('ui.motion.hint')}
            </p>
          </div>
          <Switch
            id="set-motion"
            aria-describedby="set-motion-hint"
            checked={s.reduceMotion}
            onCheckedChange={(reduceMotion) => void save({ reduceMotion })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="set-dir">{tx('ui.settingsScreen.resultsDir')}</Label>
          <Input
            id="set-dir"
            placeholder={tx('ui.settingsScreen.resultsDirHint')}
            defaultValue={s.resultsDir}
            onBlur={(e) =>
              e.target.value !== s.resultsDir && void save({ resultsDir: e.target.value.trim() })
            }
          />
        </div>
      </section>
    </Page>
  );
}

/** "Ứng dụng": updates, crash reports, guide. */
function AppTab() {
  const tx = useTx();
  const save = useSettingsSave();
  const settings = useQuery(trpc.system.settings.queryOptions());
  const s = settings.data;
  if (!s) return null;
  return (
    <Page>
      <UpdateSection />
      <section className="flex flex-col gap-4 rounded-lg border p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="set-crash">{tx('ui.crashReports.setting')}</Label>
            <p id="set-crash-hint" className="text-xs text-muted-foreground">
              {tx('ui.crashReports.hint')} {tx('ui.crashReports.restartHint')}
            </p>
          </div>
          <Switch
            id="set-crash"
            aria-describedby="set-crash-hint"
            checked={s.crashReports}
            onCheckedChange={(crashReports) => void save({ crashReports })}
          />
        </div>
      </section>
      <GuideSection />
    </Page>
  );
}

/** "Dự án và nhóm": where the project lives on disk, shared with a team through Git or a share [O-11]. */
function ProjectSection() {
  const tx = useTx();
  const projectId = useAppStore((s) => s.projectId) ?? '';
  const actions = useProjectActions();
  const status = useQuery({
    ...trpc.projects.folder.queryOptions({ id: projectId }),
    enabled: !!projectId,
  });
  const path = status.data?.path ?? null;
  return (
    <section className="flex flex-col gap-4 rounded-lg border p-4" data-testid="project-section">
      <h2 className="text-sm font-semibold">{tx('ui.settingsScreen.projectFolder')}</h2>
      <p className="text-sm text-muted-foreground">{tx('ui.settingsScreen.projectFolderHint')}</p>
      {path && (
        <p className="truncate text-sm" title={path}>
          {tx('ui.projectFolder.savedIn', { path })}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          disabled={!path}
          onClick={() =>
            void trpcClient.projects.revealFolder
              .mutate({ id: projectId })
              .catch((err: unknown) => toast.error(errorMessage(err, tx)))
          }
        >
          <FolderOpen /> {tx('ui.projectFolder.reveal')}
        </Button>
        <Button variant="outline" onClick={actions.openFolder}>
          <FolderSearch /> {tx('ui.projectFolder.open')}
        </Button>
        <Button
          variant="outline"
          disabled={!projectId}
          onClick={() =>
            void trpcClient.io.exportBundle
              .query({ projectId })
              .then((out) => downloadBase64(out.data, out.fileName, 'application/zip'))
              .catch((err: unknown) => toast.error(errorMessage(err, tx)))
          }
        >
          <Download /> {tx('ui.settingsScreen.exportProject')}
        </Button>
        <Button variant="outline" disabled={!projectId} onClick={actions.renameCurrent}>
          <Pencil /> {tx('ui.settingsScreen.renameProject')}
        </Button>
        <Button
          variant="outline"
          className="text-destructive"
          disabled={!projectId || !actions.canDelete}
          title={actions.canDelete ? undefined : tx('ui.settingsScreen.lastProject')}
          onClick={actions.deleteCurrent}
        >
          <Trash2 /> {tx('ui.settingsScreen.deleteProject')}
        </Button>
      </div>
      {actions.dialog}
    </section>
  );
}

/** "Hướng dẫn": replay the welcome + tour, open the sample project (L-01, L-02). */
function GuideSection() {
  const tx = useTx();
  const saveSettings = useSaveSettings();
  const openSamples = useOpenSamples();
  const [busy, setBusy] = useState(false);
  return (
    <section className="flex flex-col gap-4 rounded-lg border p-4">
      <h2 className="text-sm font-semibold">{tx('ui.onboarding.settingsTitle')}</h2>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">{tx('ui.onboarding.replayHint')}</p>
        <Button
          variant="outline"
          onClick={() => void saveSettings({ onboardingDone: false, tourDone: false })}
        >
          <GraduationCap /> {tx('ui.onboarding.replay')}
        </Button>
      </div>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">{tx('ui.onboarding.openSamplesHint')}</p>
        <Button
          variant="outline"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await openSamples();
            } catch (err) {
              toast.error(errorMessage(err, tx));
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? <Loader2 className="animate-spin" /> : <BookOpen />}{' '}
          {tx('ui.onboarding.openSamples')}
        </Button>
      </div>
    </section>
  );
}
