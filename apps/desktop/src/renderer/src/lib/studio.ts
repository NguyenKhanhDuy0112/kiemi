import { useAppStore } from './store';

/** The Studio is on screen: a test is open and no run screen covers it [K-06]. */
export const useInStudio = () =>
  useAppStore((s) => s.view === 'tests' && !!s.openTestId && !s.openRunId && !!s.projectId);
