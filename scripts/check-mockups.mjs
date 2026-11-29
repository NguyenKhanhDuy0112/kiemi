// Layout check of the design mockups: renders every reachable state of each
// artboard in Chrome at three window sizes and reports clipped or overflowing
// content. Own minimal renderer of `.dc.html` (not the Design runtime).
// Usage: node scripts/check-mockups.mjs [File.dc.html ...]
import { readdirSync, readFileSync } from 'node:fs';
import { chromium } from '../packages/engine/node_modules/playwright-core/index.mjs';

const DIR = new URL('../docs/design/mockup/', import.meta.url);
function load(file) {
  const src = readFileSync(new URL(file, DIR), 'utf8');
  const tpl = src.slice(src.indexOf('</helmet>') + 9, src.indexOf('</x-dc>'));
  const helmet = src
    .slice(src.indexOf('<helmet>') + 8, src.indexOf('</helmet>'))
    .replace(/<link[^>]*>/g, '');
  const code = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
  class DCLogic {
    props = {};
    setState(p) {
      this.state = { ...this.state, ...p };
    }
  }
  const C = new Function('DCLogic', code + '\nreturn Component;')(DCLogic);
  const root = { kids: [] };
  const stack = [root];
  for (const m of tpl.matchAll(
    /<(\/?)(sc-if|sc-for)\b((?:"[^"]*"|[^">])*)>|((?:(?!<\/?sc-(?:if|for)\b)[\s\S])+)/g,
  )) {
    if (m[4] !== undefined) stack.at(-1).kids.push({ text: m[4] });
    else if (m[1]) stack.pop();
    else {
      const n = { tag: m[2], attrs: m[3], kids: [] };
      stack.at(-1).kids.push(n);
      stack.push(n);
    }
  }
  const get = (s, p) => p.split('.').reduce((o, k) => o?.[k], s);
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const render = (state) => {
    const c = new C();
    c.state = state;
    const handlers = [];
    const out = (n, s) => {
      if (n.text !== undefined) {
        for (const h of n.text.matchAll(/ on(?:Click|Change)="\{\{\s*([\w.]+)\s*\}\}"/g)) {
          const f = get(s, h[1]);
          if (f) handlers.push([h[1], f]);
        }
        return n.text
          .replace(/ on(?:Click|Change)="[^"]*"/g, '')
          .replace(/ checked="\{\{\s*([\w.]+)\s*\}\}"/g, (_, p) => (get(s, p) ? ' checked' : ''))
          .replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, p) => esc(get(s, p) ?? ''));
      }
      const p = n.attrs.match(/(?:value|list)="\{\{\s*([\w.]+)\s*\}\}"/)[1];
      if (n.tag === 'sc-if') return get(s, p) ? n.kids.map((k) => out(k, s)).join('') : '';
      const as = n.attrs.match(/as="(\w+)"/)[1];
      return get(s, p)
        .map((i) => n.kids.map((k) => out(k, { ...s, [as]: i })).join(''))
        .join('');
    };
    const body = root.kids.map((k) => out(k, c.renderVals())).join('');
    return { html: body, handlers, c };
  };
  return { initial: new C().state, render, helmet };
}
// Every distinct screen reachable by clicking, breadth first, plus extra forced states.
function states(board, extra = [], cap = 220) {
  const queue = [board.initial, ...extra.map((e) => ({ ...board.initial, ...e }))];
  const seenState = new Set();
  const seenHtml = new Set();
  const result = [];
  const forced = queue.length;
  let i = 0;
  while (queue.length && (result.length < cap || i < forced) && seenState.size < 4000) {
    const st = queue.shift();
    i++;
    const key = JSON.stringify(st);
    if (seenState.has(key)) continue;
    seenState.add(key);
    const { html, handlers, c } = board.render(structuredClone(st));
    if (!seenHtml.has(html)) {
      seenHtml.add(html);
      result.push({ state: st, html });
    }
    const per = new Map();
    for (const [name, fn] of handlers) {
      const n = per.get(name) ?? 0;
      if (n > 45) continue;
      per.set(name, n + 1);
      const before = c.state;
      fn({ target: { value: 'x' } });
      if (c.state !== before) {
        queue.push(c.state);
        c.state = before;
      }
    }
  }
  return result;
}

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(DIR).filter((f) => /^(Record|Studio.|App).*\.dc\.html$/.test(f));
/** Window sizes of the mockups: 0 = 1440×900, 1 = 1280×800, 2 = 960×600 (app minimum). */
const sizes = [0, 1, 2];
const extras = JSON.parse(
  readFileSync(new URL('check-mockups.states.json', import.meta.url), 'utf8'),
);
const font =
  'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap';
const browser = await chromium.launch({ channel: 'chrome' });
const pg = await browser.newPage({ viewport: { width: 1440, height: 948 } });
await pg.setContent(
  `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${font}"><style id="h"></style><div id="app"></div>`,
  { waitUntil: 'networkidle' },
);
let total = 0;
for (const file of files) {
  const board = load(file);
  const found = new Map();
  let count = 0;
  for (const [size, dark] of [...sizes.map((z) => [z, false]), [0, true]]) {
    const patch = { ...(size ? { win: size } : {}), ...(dark ? { dark: true } : {}) };
    const base = { ...board, initial: { ...board.initial, ...patch } };
    const list = states(
      base,
      (extras[file] || []).map((e) => ({ ...e, ...patch })),
    ).filter((x) => (x.state.win || 0) === size && Boolean(x.state.dark) === dark);
    for (const { state, html } of list) {
      count++;
      const issues = await pg.evaluate(
        async ([css, html]) => {
          document.getElementById('h').textContent =
            css.replace(/<\/?style>/g, '') +
            '*{animation:none !important;transition:none !important}';
          document.getElementById('app').innerHTML = html;
          await document.fonts.ready;
          const out = [];
          const label = (el) =>
            el.tagName.toLowerCase() +
            (el.getAttribute('aria-label') ? '[' + el.getAttribute('aria-label') + ']' : '') +
            ' "' +
            (el.innerText || el.value || '').replace(/\s+/g, ' ').slice(0, 60) +
            '"';
          for (const el of document.querySelectorAll('#app *')) {
            if (el.closest('svg') || ['OPTION', 'SELECT'].includes(el.tagName)) continue;
            if (el.closest('[data-mockbar]')) continue;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.display === 'inline' || !el.clientWidth) continue;
            const ox = el.scrollWidth - el.clientWidth,
              oy = el.scrollHeight - el.clientHeight;
            const scrollsX = ['auto', 'scroll'].includes(cs.overflowX),
              scrollsY = ['auto', 'scroll'].includes(cs.overflowY);
            const region = ['ASIDE', 'SECTION', 'HEADER', 'NAV'].includes(el.tagName);
            if (el.tagName === 'INPUT') {
              if (el.type === 'text' && ox > 2) out.push('chữ trong ô nhập bị cắt: ' + label(el));
              continue;
            }
            if (el.tagName === 'TEXTAREA') continue;
            if (ox > 1 && cs.textOverflow !== 'ellipsis' && (!scrollsX || region))
              out.push('tràn ngang: ' + label(el) + ' +' + ox);
            if (oy > 3 && !scrollsY) out.push('tràn/cắt dọc: ' + label(el) + ' +' + oy);
            // text crushed into a thin column (not "broken", but unreadable)
            if (
              ['SPAN', 'DIV', 'LABEL', 'STRONG'].includes(el.tagName) &&
              el.clientWidth < 100 &&
              [...el.childNodes].some(
                (n) => n.nodeType === 3 && n.textContent.trim().length > 18,
              ) &&
              el.clientHeight > 70
            )
              out.push('chữ bị ép thành cột hẹp: ' + label(el));
            // a button squeezed so its label wraps onto several lines
            if (el.tagName === 'BUTTON' && el.style.height && parseFloat(el.style.height) <= 40) {
              const r = document.createRange();
              r.selectNodeContents(el);
              const tops = new Set(
                [...r.getClientRects()]
                  .filter((q) => q.width > 1)
                  .map((q) => Math.round(q.top / 12)),
              );
              if (
                tops.size > 1 &&
                !el.querySelector(
                  'br,div,span[style*="display:block"],span[style*="display: block"]',
                ) &&
                r.getBoundingClientRect().height > 28
              )
                out.push('chữ trong nút xuống dòng: ' + label(el));
            }
          }
          const primaries = [...document.querySelectorAll('#app button')].filter(
            (b) =>
              !b.closest('[data-mockbar]') &&
              getComputedStyle(b).backgroundColor === 'rgb(203, 210, 248)',
          );
          // with a modal dialog open only the dialog counts [U-23]
          const dlg = document.querySelector('#app [role=dialog]');
          const active = dlg ? primaries.filter((b) => dlg.contains(b)) : primaries;
          if (active.length > 1)
            out.push(`hơn 1 nút chính: ${active.map((b) => b.innerText).join(' | ')}`);
          // navigation labels must never be cut, even with an ellipsis (buttons do not
          // report it through scrollWidth: measure the text itself)
          for (const el of document.querySelectorAll('#app nav button, #app [role=tab]')) {
            if (!el.clientWidth) continue;
            const range = document.createRange();
            range.selectNodeContents(el);
            const cs = getComputedStyle(el);
            const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            if (range.getBoundingClientRect().width > room + 0.5)
              out.push(`nhãn điều hướng bị cắt: ${label(el)}`);
          }
          const rgba = (c) => {
            const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
            return [m[0], m[1], m[2], m[3] ?? 1];
          };
          const lum = (c) => {
            const [r, g, b] = c.map((v) => {
              const x = v / 255;
              return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const backdrop = (el) => {
            const layers = [];
            for (let n = el; n; n = n.parentElement) {
              const c = rgba(getComputedStyle(n).backgroundColor);
              if (c[3] > 0) layers.push(c);
              if (c[3] === 1) break;
            }
            return layers
              .reverse()
              .reduce(
                (under, c) => under.map((v, k) => c[k] * c[3] + v * (1 - c[3])),
                [255, 255, 255],
              );
          };
          for (const el of document.querySelectorAll('#app *')) {
            if (el.closest('svg, [data-mockbar]') || el.tagName === 'OPTION') continue;
            const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
            if (!own || !el.getClientRects().length) continue;
            const cs = getComputedStyle(el);
            const size = parseFloat(cs.fontSize);
            if (size < 13) out.push(`chữ nhỏ hơn 13px (${size}px): ${label(el)}`);
            let faded = false;
            for (let n = el; n; n = n.parentElement)
              if (parseFloat(getComputedStyle(n).opacity) < 1) faded = true; // disabled items
            if (faded) continue;
            const bg = backdrop(el);
            const fg = rgba(cs.color);
            const [hi, lo] = [lum(fg.slice(0, 3)), lum(bg)].sort((a, b) => b - a);
            const ratio = (hi + 0.05) / (lo + 0.05);
            const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
            if (ratio < (large ? 3 : 4.5))
              out.push(
                `tương phản thấp ${ratio.toFixed(2)} (chữ ${cs.color} nền rgb(${bg.map(Math.round)})): ${label(el)}`,
              );
          }
          for (const aside of document.querySelectorAll('#app aside, #app main')) {
            const box = aside.getBoundingClientRect();
            for (const b of aside.querySelectorAll('button')) {
              if (getComputedStyle(b).backgroundColor !== 'rgb(203, 210, 248)') continue;
              const r = b.getBoundingClientRect();
              if (r.bottom > box.bottom + 1 || r.top < box.top - 1)
                out.push('nút chính nằm ngoài tầm nhìn: ' + label(b));
            }
          }
          return out;
        },
        [board.helmet, html],
      );
      for (const x of issues) {
        const k = `${dark ? 'tối ' : ''}${size ? `cỡ${size} ` : ''}${x}`;
        if (!found.has(k)) found.set(k, JSON.stringify(state).slice(0, 110));
      }
    }
  }
  total += found.size;
  console.log('==', file, 'màn đã kiểm:', count, 'lỗi:', found.size);
  for (const [k, v] of [...found].slice(0, Number(process.env.MAX || 12)))
    console.log('  ', k, '@', v);
}
console.log('TỔNG LỖI', total);
await browser.close();
process.exit(total ? 1 : 0);
