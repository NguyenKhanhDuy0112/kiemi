/** Labels typed in one box: split on commas, trimmed, no empties, no duplicates (case-insensitive). */
export function parseLabels(text: string, existing: readonly string[] = []): string[] {
  const seen = new Set(existing.map((t) => t.toLowerCase()));
  const out: string[] = [];
  for (const raw of text.split(/[,;\n]/)) {
    const tag = raw.trim();
    if (!tag || seen.has(tag.toLowerCase())) continue;
    seen.add(tag.toLowerCase());
    out.push(tag);
  }
  return out;
}
