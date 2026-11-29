interface FolderNode {
  id: string;
  name: string;
  parentId: string | null;
}

/** Folder names from the root down to `folderId`; stops at a missing or repeated parent. */
export function folderPath(folders: readonly FolderNode[], folderId: string | null): string[] {
  const byId = new Map(folders.map((f) => [f.id, f]));
  const seen = new Set<string>();
  const names: string[] = [];
  let next = folderId;
  while (next && !seen.has(next)) {
    seen.add(next);
    const folder = byId.get(next);
    if (!folder) break;
    names.unshift(folder.name);
    next = folder.parentId;
  }
  return names;
}
