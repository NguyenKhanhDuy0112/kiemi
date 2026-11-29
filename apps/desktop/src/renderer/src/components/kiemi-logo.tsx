import { cn } from '@renderer/lib/utils';
import iconUrl from '../../../../build/icon.svg';

/** A proper name: the same in every language. */
const BRAND = 'Kiemi';

/**
 * The Kiemi logo [U-25]: the app icon itself (one source, `build/icon.svg`), in its own
 * brand colours in both themes. `wordmark` adds the name next to it.
 */
export function KiemiLogo({
  wordmark = false,
  className,
}: {
  wordmark?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('flex items-center gap-2', className)} data-testid="kiemi-logo">
      <img src={iconUrl} alt={wordmark ? '' : BRAND} className="size-8 shrink-0" />
      {wordmark && <strong className="text-lg">{BRAND}</strong>}
    </span>
  );
}
