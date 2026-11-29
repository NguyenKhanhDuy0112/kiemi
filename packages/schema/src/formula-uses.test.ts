import { describe, expect, it } from 'vitest';
import { callsFormula } from './formulas';

describe('where a formula is used [P-11]', () => {
  it('finds calls in nested params, ignoring case', () => {
    const steps = [{ params: { steps: [{ params: { value: '{{ tongDon (gio, 0) }}' } }] } }];
    expect(callsFormula(steps, 'TongDon')).toBe(true);
    expect(callsFormula('{{ROUND(TổngĐơn(a),0)}}', 'TổngĐơn')).toBe(true);
  });

  it('does not match longer names, members or plain words', () => {
    expect(callsFormula('{{TongDonHang(a)}}', 'TongDon')).toBe(false);
    expect(callsFormula('{{SubTongDon(a)}}', 'TongDon')).toBe(false);
    expect(callsFormula('{{fake.name()}}', 'name')).toBe(false);
    expect(callsFormula('TongDon của khách', 'TongDon')).toBe(false);
    expect(callsFormula('x', '')).toBe(false);
  });
});
