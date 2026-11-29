import { type Step, type StepInput, StepSchema, TestCaseSchema } from '@kiemi/schema';
import type { Browser } from 'playwright-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDefaultRegistry } from '../actions';
import { SessionPages } from '../browser';
import { isTryable, tryStep } from '../run/try-step';
import { launchTestBrowser } from '../testing/browser';

const registry = createDefaultRegistry();
let browser: Browser;
beforeAll(async () => {
  browser = await launchTestBrowser();
});
afterAll(async () => {
  await browser?.close();
});

const step = (input: StepInput): Step => StepSchema.parse(input);
const request = {
  runId: 'try',
  testCase: TestCaseSchema.parse({
    schemaVersion: 2,
    id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f21',
    name: 'try',
    steps: [],
    cleanup: [{ id: 'c1', action: 'goto', params: { url: 'about:blank' } }],
  }),
};

describe('try a step on the open page [K-07]', () => {
  it('saves values, compares with them and leaves the page as it is', async () => {
    const sessions = new SessionPages(browser);
    const page = await sessions.page('default');
    await page.setContent(`<table id="cart"><tr><th>Tên</th><th>Giá</th></tr>
      <tr><td>Áo</td><td>129.000</td></tr></table><p id="total">129.000 ₫</p>
      <input id="note" value="giữ nguyên">`);
    const saved = await tryStep(
      request,
      step({ id: 't1', action: 'extractTable', params: { target: { css: '#cart' }, into: 'gio' } }),
      { registry, sessions },
    );
    expect(saved.result.status).toBe('passed');
    expect(saved.variables.gio).toHaveLength(1);

    const check = (value: string) =>
      tryStep(
        request,
        step({
          id: 't2',
          action: 'assertNumber',
          // Its own long timeout does not make a try wait that long.
          timeoutMs: 60_000,
          params: { target: { css: '#total' }, value },
        }),
        { registry, sessions, variables: saved.variables },
      );
    expect((await check('{{SUM(gio, "Giá")}}')).result.status).toBe('passed');
    const started = Date.now();
    const failed = await check('130000');
    expect(Date.now() - started).toBeLessThan(10_000);
    expect(failed.result).toMatchObject({
      status: 'failed',
      error: { code: 'ASSERTION_FAILED', details: { actual: '129000' } },
    });
    expect(failed.variables.gio).toHaveLength(1);

    // Nothing was closed, cleaned up or navigated away.
    expect(page.isClosed()).toBe(false);
    expect(await page.locator('#note').inputValue()).toBe('giữ nguyên');
    await sessions.closeAll();
  });

  it('refuses a step that does more than read', async () => {
    const sessions = new SessionPages(browser);
    const click = step({ id: 't3', action: 'click', params: { target: { css: '#x' } } });
    await expect(tryStep(request, click, { registry, sessions })).rejects.toMatchObject({
      code: 'NOT_TRYABLE',
    });
    await sessions.closeAll();
  });

  it('knows which steps only read', () => {
    const can = (action: string, params: Record<string, unknown> = {}) =>
      isTryable(registry, { action, params });
    expect(['assertText', 'assertTable', 'extract', 'assertSeo'].every((a) => can(a))).toBe(true);
    expect(['click', 'crawl', 'timed', 'assertRequest', 'assertLayout'].some((a) => can(a))).toBe(
      false,
    );
    expect(can('api', { method: 'GET' })).toBe(true);
    expect(can('api', { method: 'DELETE' })).toBe(false);
    expect(can('queryDb', { write: true })).toBe(false);
    expect(can('queryDb')).toBe(true);
  });
});
