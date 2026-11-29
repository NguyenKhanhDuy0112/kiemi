import { cn } from '@renderer/lib/utils';
import type { ReactNode } from 'react';

/** A page of one family of screens: a slim tab bar over the active tab's content [U-20, U-24]. */
export function TabbedPage<T extends string>({
  testId,
  title,
  tabsLabel,
  tabs,
  value,
  onChange,
  children,
}: {
  testId: string;
  /** Page title, read by screen readers only (the sidebar already names the page). */
  title: string;
  tabsLabel: string;
  tabs: readonly { key: T; label: string }[];
  value: T;
  onChange(key: T): void;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col" data-testid={testId}>
      <header className="flex h-12 shrink-0 items-center gap-4 border-b px-4">
        <h1 className="sr-only">{title}</h1>
        <div role="tablist" aria-label={tabsLabel} className="flex gap-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={value === t.key}
              onClick={() => onChange(t.key)}
              className={cn(
                'h-8 rounded-md px-3 text-sm hover:bg-accent/60',
                value === t.key && 'bg-accent font-semibold',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>
      <div role="tabpanel" className="flex min-h-0 flex-1 flex-col">
        {children}
      </div>
    </div>
  );
}
