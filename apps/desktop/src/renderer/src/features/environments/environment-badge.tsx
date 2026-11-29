import { envColor } from '@renderer/lib/environment';
import { useTx } from '@renderer/lib/tx';
import { cn } from '@renderer/lib/utils';
import { ShieldAlert } from 'lucide-react';
import { useCurrentEnvironment } from './current-environment';

export interface EnvLook {
  name: string;
  type?: 'dev' | 'test' | 'uat' | 'staging' | 'production' | 'other' | null;
  color?: string | null;
  protected?: boolean | null;
}

/** Coloured pill naming an environment; red with a shield when protected [O-03, W-10]. */
export function EnvironmentPill({ env, className }: { env: EnvLook; className?: string }) {
  const tx = useTx();
  return (
    <span
      className={cn(
        'inline-flex max-w-56 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium',
        env.protected && 'border-fail bg-fail-soft text-fail-text',
        className,
      )}
      style={env.protected ? undefined : { borderColor: envColor(env) }}
    >
      <span
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: envColor(env) }}
        aria-hidden
      />
      <span className="truncate">{env.name}</span>
      {env.type && env.type !== 'other' && env.type.toLowerCase() !== env.name.toLowerCase() && (
        <span className="text-muted-foreground">{tx(`ui.environments.types.${env.type}`)}</span>
      )}
      {env.protected && (
        <ShieldAlert className="size-3.5" aria-label={tx('ui.environments.protectedBadge')} />
      )}
    </span>
  );
}

/** Title bar: the environment the next run will use (run options or the first one). */
export function CurrentEnvironmentBadge() {
  const tx = useTx();
  const { environments, current } = useCurrentEnvironment();
  if (!environments) return null;
  if (!current) {
    return <span className="text-xs text-muted-foreground">{tx('ui.environments.noCurrent')}</span>;
  }
  return (
    <span title={tx('ui.environments.current', { name: current.name })}>
      <EnvironmentPill env={current} />
    </span>
  );
}
