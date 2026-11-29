import { useAppStore } from '@renderer/lib/store';
import { SharedLibrary } from '../elements/shared-library';

/** "Bước chung": steps shared inside the project and across projects [D-01, O-07]. */
export function SharedStepsTab() {
  const projectId = useAppStore((s) => s.projectId) ?? '';
  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <SharedLibrary
        projectId={projectId}
        projectElements={[]}
        testDoc={undefined}
        onSaveDoc={() => undefined}
        stepsOnly
      />
    </div>
  );
}
