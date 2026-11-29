/** Tree ids to expand so an item created in `folderId` / `productId` is on screen [U-21]. */
export function pathTo(
  folders: readonly { id: string; parentId: string | null; productId: string | null }[],
  folderId: string | null,
  productId: string | null,
): string[] {
  const byId = new Map(folders.map((f) => [f.id, f]));
  const ids: string[] = [];
  let folder = folderId ? byId.get(folderId) : undefined;
  let product = productId;
  while (folder && !ids.includes(folder.id)) {
    ids.push(folder.id);
    // A sub-folder lives in the product of its top folder.
    product = folder.productId ?? product;
    folder = folder.parentId ? byId.get(folder.parentId) : undefined;
  }
  return product ? [...ids, product] : ids;
}

/** `collapsed` without `ids`. */
export function expand(collapsed: ReadonlySet<string>, ids: readonly string[]): Set<string> {
  const next = new Set(collapsed);
  for (const id of ids) next.delete(id);
  return next;
}
