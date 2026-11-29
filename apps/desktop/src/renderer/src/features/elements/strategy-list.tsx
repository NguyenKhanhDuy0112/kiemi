import type { LocatorStrategy } from '@kiemi/schema';
import { strategyText } from '../editor/strategies';

/** Advanced mode: the raw ways to find an element, in the order they are tried (C-07). */
export function StrategyList({ strategies }: { strategies: readonly LocatorStrategy[] }) {
  return (
    <ol className="mt-2 flex list-decimal flex-col gap-0.5 pl-9 font-mono text-xs text-muted-foreground">
      {strategies.map((s, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: order is the identity.
        <li key={i} className="break-all">
          {strategyText(s)}
        </li>
      ))}
    </ol>
  );
}
