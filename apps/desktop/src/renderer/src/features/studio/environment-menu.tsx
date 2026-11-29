import { Button } from '@renderer/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@renderer/components/ui/dropdown-menu';
import { envColor } from '@renderer/lib/environment';
import { useAppStore } from '@renderer/lib/store';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import { ChevronDown, Settings2, ShieldAlert } from 'lucide-react';
import { useCurrentEnvironment } from '../environments/current-environment';
import { EnvironmentPill } from '../environments/environment-badge';
import { useRunStore } from '../run/run-store';

const NONE = 'none';

/** Studio top bar: which environment runs and recordings use; picking one changes it [K-06]. */
export function EnvironmentMenu() {
  const tx = useTx();
  const setView = useAppStore((s) => s.setView);
  const { environments, current } = useCurrentEnvironment();
  if (!environments) return null;
  const name = current?.name ?? tx('ui.environments.noCurrent');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          data-testid="studio-environment"
          aria-label={tx('ui.studio.environment', { name })}
          className={cn(
            'max-w-52 shrink-0',
            current?.protected && 'border-fail bg-fail-soft text-fail-text',
          )}
        >
          {current?.protected ? (
            <ShieldAlert />
          ) : (
            current && (
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: envColor(current) }}
                aria-hidden
              />
            )
          )}
          <span className="truncate">{name}</span>
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuRadioGroup
          value={current?.id ?? NONE}
          onValueChange={(id) => {
            const { prefs, setPrefs } = useRunStore.getState();
            setPrefs({ ...prefs, environmentId: id === NONE ? null : id });
          }}
        >
          {environments.map((e) => (
            <DropdownMenuRadioItem key={e.id} value={e.id}>
              <EnvironmentPill env={e} />
            </DropdownMenuRadioItem>
          ))}
          <DropdownMenuRadioItem value={NONE}>
            {tx('ui.studio.noEnvironment')}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => setView('environments')}>
          <Settings2 /> {tx('ui.studio.manageEnvironments')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
