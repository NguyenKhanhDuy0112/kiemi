import { VariableStore } from '@kiemi/engine';
import { describe, expect, it } from 'vitest';
import {
  type CalcLine,
  calcExpression,
  calcNames,
  compileCalc,
  parseTyped,
  toSharedFormula,
} from './calc';

const num = (text: string) => ({ kind: 'number' as const, text });
/** The demo shop's rules, as a tester would pick them. */
const cart: CalcLine[] = [
  { op: 'start', term: { kind: 'product', table: 'gio', a: 'Đơn giá', b: 'SL' } },
  { op: 'subtractPercent', term: { kind: 'name', name: 'env.giam' } },
  { op: 'addPercent', term: num('8') },
  { op: 'addUnless', term: num('30.000'), from: num('500.000'), compare: 1 },
  { op: 'round', digits: 0 },
];
const rows = [
  { 'Đơn giá': '150.000 ₫', SL: '2' },
  { 'Đơn giá': '80.000 ₫', SL: '1' },
];

function evaluate(expression: string, values: Record<string, unknown>, formulas = {}) {
  const store = new VariableStore({ formulas, env: { variables: { giam: '10' } } as never });
  for (const [k, v] of Object.entries(values)) store.set(k, v);
  return store.evaluate(expression);
}

describe('calculation lines as a formula [K-07, P-11]', () => {
  it('reads numbers the way testers type them', () => {
    expect(['25.000', '1.250.000,5', '1,5', '8', 'a', ''].map(parseTyped)).toEqual([
      25_000,
      1_250_000.5,
      1.5,
      8,
      undefined,
      undefined,
    ]);
  });

  it('gives the value after every line', () => {
    const steps = compileCalc(cart).map((e) =>
      Math.round(Number(evaluate(e ?? '', { gio: rows }))),
    );
    // 380.000 → −10% → +8% → +30.000 (342.000 is below 500.000) → rounded.
    expect(steps).toEqual([380_000, 342_000, 369_360, 399_360, 399_360]);
  });

  it('waits while a line is incomplete', () => {
    const half: CalcLine[] = [
      { op: 'start', term: num('1') },
      { op: 'add', term: { kind: 'name', name: '' } },
      { op: 'round', digits: 0 },
    ];
    expect(compileCalc(half)).toEqual(['1', undefined, undefined]);
    expect(calcExpression(half)).toBeUndefined();
    expect(calcExpression([])).toBeUndefined();
  });

  it('binds × and ÷ to everything above them', () => {
    const lines: CalcLine[] = [
      { op: 'start', term: num('1') },
      { op: 'add', term: num('2') },
      { op: 'multiply', term: num('3') },
    ];
    expect(evaluate(calcExpression(lines) ?? '', {})).toBe(9);
  });

  it('becomes a shared formula that gives the same result', () => {
    expect(calcNames(cart)).toEqual(['gio', 'env.giam']);
    const f = toSharedFormula('TongGio', cart);
    expect(f?.params).toEqual(['gio', 'env_giam']);
    expect(f?.call).toBe('TongGio(gio, env.giam)');
    const out = evaluate(f?.call ?? '', { gio: rows }, { TongGio: f });
    expect(out).toBe(399_360);
  });
});
