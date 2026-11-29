import { useAppStore } from '@renderer/lib/store';
import { PopupRulesEditor } from '../environments/popup-rules';

/** "Popup": rules that close pop-ups on their own while a test runs [W-09]. */
export function PopupsTab() {
  const projectId = useAppStore((s) => s.projectId) ?? '';
  return (
    <div className="min-h-0 flex-1 overflow-auto p-4">
      <PopupRulesEditor projectId={projectId} />
    </div>
  );
}
