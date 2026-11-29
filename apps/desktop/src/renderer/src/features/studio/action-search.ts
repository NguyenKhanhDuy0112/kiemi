/** Lower case without Vietnamese marks, so "kiem tra" finds "Kiểm tra". */
export function plainText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
}

export interface ActionGroup {
  group: string;
  name: string;
  items: { type: string; label: string }[];
}

/** Groups narrowed to the actions whose label holds every word of the query. */
export function searchGroups(groups: readonly ActionGroup[], query: string): ActionGroup[] {
  const words = plainText(query).split(/\s+/).filter(Boolean);
  return groups
    .map((g) => ({
      ...g,
      items: g.items.filter((a) => {
        const label = plainText(a.label);
        return words.every((w) => label.includes(w));
      }),
    }))
    .filter((g) => g.items.length > 0);
}
