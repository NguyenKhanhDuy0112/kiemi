import { useAppStore } from '@renderer/lib/store';
import { trpc } from '@renderer/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import { useRunStore } from '../run/run-store';

/** The environment the next run will use: the one chosen, else the first one (null = none). */
export function useCurrentEnvironment() {
  const projectId = useAppStore((s) => s.projectId);
  const chosen = useRunStore((s) => s.prefs.environmentId);
  const envs = useQuery({
    ...trpc.environments.list.queryOptions({ projectId: projectId ?? '' }),
    enabled: !!projectId,
  });
  const env =
    chosen === null
      ? undefined
      : chosen === undefined
        ? envs.data?.[0]
        : envs.data?.find((e) => e.id === chosen);
  return { environments: envs.data, current: env };
}
