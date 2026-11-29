import { useAppStore } from '@renderer/lib/store';
import { useEditorStore } from '../editor/editor-store';

/** ⌘J and the ⌘K entry: in the Studio the assistant is a work panel, elsewhere the side column [U-22]. */
export function toggleAssistant(): void {
  const app = useAppStore.getState();
  const inStudio = app.view === 'tests' && !!app.openTestId && !app.openRunId && !!app.projectId;
  if (!app.projectId) return;
  if (inStudio) {
    const editor = useEditorStore.getState();
    editor.openPanel(editor.panel === 'assistant' ? 'step' : 'assistant');
  } else app.setAiOpen(!app.aiOpen);
}
