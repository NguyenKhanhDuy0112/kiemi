import type { TestCase } from '@kiemi/schema';
import { trpc } from '@renderer/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import { useCurrentEnvironment } from '../environments/current-environment';
import { type MissingValue, missingValues } from './missing-values';

/** What the open test still lacks on the environment of the top bar. */
export function useMissingValues(doc: TestCase): MissingValue[] {
  const { environments, current } = useCurrentEnvironment();
  const id = current?.id ?? '';
  const env = useQuery({ ...trpc.environments.get.queryOptions({ id }), enabled: !!id });
  const effective = useQuery({
    ...trpc.testCases.effectiveVariables.queryOptions({
      testCaseId: doc.id,
      environmentId: current?.id ?? null,
    }),
    enabled: !!environments,
  });
  // Say nothing until both answers are in: a loading list must not look like a missing value.
  if (!effective.data || (id && !env.data)) return [];
  const names = effective.data.map((v) => v.name);
  return missingValues(doc, {
    secrets: (env.data?.secrets ?? []).map((s) => s.name),
    environment: [...Object.keys(env.data?.variables ?? {}), ...names],
    variables: names,
  });
}
