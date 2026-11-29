/** A ref key derived from an element name: "Nút Lưu" → el_Nut_Luu. */
export function refFromName(name: string, taken: ReadonlySet<string>): string {
  const base = `el_${
    name
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/đ/gi, 'd')
      .replace(/[^A-Za-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40) || 'phan_tu'
  }`;
  let ref = base;
  for (let n = 2; taken.has(ref); n++) ref = `${base}_${n}`;
  return ref;
}
