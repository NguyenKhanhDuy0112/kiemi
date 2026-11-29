import { useEffect, useState } from 'react';

/** Below this width the sidebar starts as an icon rail, so screens keep their room [U-26]. */
export const WIDE_WINDOW = '(min-width: 1200px)';

/** Sidebar open state: follows the window width, and the user can still toggle it. */
export function useSidebarOpen(): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(() => window.matchMedia(WIDE_WINDOW).matches);
  useEffect(() => {
    const query = window.matchMedia(WIDE_WINDOW);
    const follow = () => setOpen(query.matches);
    query.addEventListener('change', follow);
    return () => query.removeEventListener('change', follow);
  }, []);
  return [open, setOpen];
}
