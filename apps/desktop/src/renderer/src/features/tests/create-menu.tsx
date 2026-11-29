import { Button } from '@renderer/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@renderer/components/ui/dropdown-menu';
import { useTx } from '@renderer/lib/tx';
import {
  BookOpen,
  Boxes,
  ChevronDown,
  ClipboardList,
  Copy,
  FilePlus2,
  FolderPlus,
  FolderSearch,
  Layers,
  LayoutTemplate,
  Plus,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';

export interface CreateMenuActions {
  newTest(): void;
  newFolder(): void;
  newProduct(): void;
  newSuite(): void;
  fromDescription(): void;
  fromForm(): void;
  permissionTest(): void;
  importFile(): void;
  templates: { key: string }[];
  fromTemplate(key: string): void;
  cloneProject(): void;
  openFolder(): void;
  openSamples(): void;
}

/** "Tạo mới ▾": every way to add something to the project, in one menu [U-23]. */
export function CreateMenu({ a }: { a: CreateMenuActions }) {
  const tx = useTx();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" data-testid="create-menu">
          <Plus /> {tx('ui.tree.create.title')} <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuItem onSelect={a.newTest}>
          <FilePlus2 /> {tx('ui.tree.create.test')}
          <DropdownMenuShortcut>⌘N</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={a.newFolder}>
          <FolderPlus /> {tx('ui.tree.newFolder')}
          <DropdownMenuShortcut>⌘⇧N</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={a.newProduct}>
          <Boxes /> {tx('ui.product.newProduct')}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={a.newSuite}>
          <Layers /> {tx('ui.tree.newSuite')}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={a.fromDescription}>
          <Sparkles /> {tx('ui.tree.create.fromDescription')}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={a.fromForm}>
          <ClipboardList /> {tx('ui.tree.create.fromForm')}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={a.permissionTest}>
          <ShieldCheck /> {tx('ui.tree.create.permission')}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={a.importFile}>
          <Upload /> {tx('ui.tree.create.importFile')}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <LayoutTemplate /> {tx('ui.templates.menu')}…
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {a.templates.map((t) => (
              <DropdownMenuItem key={t.key} onSelect={() => a.fromTemplate(t.key)}>
                {tx(`ui.templates.${t.key}`)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem onSelect={a.cloneProject}>
          <Copy /> {tx('ui.templates.cloneMenu')}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={a.openFolder}>
          <FolderSearch /> {tx('ui.projectFolder.open')}…
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={a.openSamples}>
          <BookOpen /> {tx('ui.onboarding.sampleAction')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
