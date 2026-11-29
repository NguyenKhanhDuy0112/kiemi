/** A run of consecutive finished-and-passed rows folded into one line: "✓ 1–5 · 5 bước đạt". */
export interface PassedGroup {
  start: number;
  end: number;
}

/**
 * Finds runs of at least `min` consecutive rows where `foldable(i)` holds. Rows in the
 * result are `[start, end]` indexes (inclusive) into the original list.
 */
export function passedGroups(
  count: number,
  foldable: (i: number) => boolean,
  min = 3,
): PassedGroup[] {
  const groups: PassedGroup[] = [];
  let start = -1;
  for (let i = 0; i <= count; i++) {
    const ok = i < count && foldable(i);
    if (ok && start < 0) start = i;
    if (!ok && start >= 0) {
      if (i - start >= min) groups.push({ start, end: i - 1 });
      start = -1;
    }
  }
  return groups;
}
