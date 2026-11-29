// @vitest-environment node
import { type DemoSite, startDemoSite } from '@kiemi/demo-site/server';
import { createDefaultRegistry, runTestCase, SessionPages, tryStep } from '@kiemi/engine';
import { type PickedElement, type Recorder, startRecorder } from '@kiemi/recorder';
import { type Step, type TestCase, TestCaseSchema } from '@kiemi/schema';
import { type Browser, chromium, type Page } from 'playwright-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type CalcLine, calcExpression } from '../../renderer/src/features/studio/calc';
import { saveKinds, saveStep } from '../../renderer/src/features/studio/saved-values';

/**
 * K-07 acceptance: record a cart, save its table, work out the total from the tester's own rules
 * and run it. A shop that computes VAT wrongly must fail by the exact amount.
 */
let browser: Browser;
let site: DemoSite;
beforeAll(async () => {
  for (const channel of ['chrome', 'msedge', undefined] as const) {
    try {
      browser = await chromium.launch({ ...(channel ? { channel } : {}), headless: true });
      break;
    } catch {
      // try the next browser
    }
  }
  site = await startDemoSite();
});
afterAll(async () => {
  await browser?.close();
  await site?.close();
});

const registry = createDefaultRegistry();
const number = (text: string) => ({ kind: 'number' as const, text });
/** The shop's rules as the tester picks them; no number is read off the page being checked. */
const rules: CalcLine[] = [
  { op: 'start', term: { kind: 'product', table: 'gio', a: 'Đơn giá', b: 'SL' } },
  { op: 'subtractPercent', term: number('10') },
  { op: 'addPercent', term: number('8') },
  { op: 'addUnless', term: number('30.000'), from: number('500.000'), compare: 1 },
  { op: 'round', digits: 0 },
];

async function pointAt(rec: Recorder, page: Page, selector: string): Promise<PickedElement> {
  const picking = rec.pickElement();
  await new Promise((r) => setTimeout(r, 300));
  await page.locator(selector).click();
  const picked = await picking;
  if (!picked) throw new Error(`nothing picked at ${selector}`);
  return picked;
}

const step = (id: string, action: string, params: Record<string, unknown>): Step => ({
  id,
  action,
  params,
  session: 'default',
  enabled: true,
  mode: 'hard',
});

/** Records the cart journey and adds the table and the check the way the Studio does. */
async function recordCart(): Promise<TestCase> {
  const sessions = new SessionPages(browser);
  const rec = await startRecorder(await sessions.context('default'), {
    startUrl: `${site.url}/shop.html`,
    baseUrl: site.url,
  });
  // The recorder's tab is the one it opened itself.
  const page = rec.page as Page;
  const add = (name: string) => page.getByRole('button', { name: `Thêm ${name}`, exact: true });
  await add('Áo thun').click();
  await add('Áo thun').click();
  await add('Mũ lưỡi trai').click();
  await page.locator('#coupon').pressSequentially('GIAM10');
  await page.locator('#apply-coupon').click();
  await expect.poll(() => rec.steps.length).toBe(6);

  const cell = await pointAt(rec, page, '#cart tbody tr:first-child td:first-child');
  expect(saveKinds(cell)).toContain('table');
  const table = saveStep(cell, 'table', 'gio');
  const total = await pointAt(rec, page, '[data-testid="total"]');
  const check = step('k2', 'assertNumber', {
    target: total.locator,
    value: `{{${calcExpression(rules)}}}`,
  });
  const save = step('k1', table.action, table.params);

  // "Dùng được ngay": both work on the page being recorded.
  const request = {
    runId: 'try',
    testCase: TestCaseSchema.parse({
      schemaVersion: 2,
      id: '0193a5b2-7c4e-7d1a-9f3b-2c8e4a6d1f26',
      name: 'try',
      steps: [],
    }),
  };
  await sessions.setActivePage('default', page);
  const saved = await rec.quiet(() => tryStep(request, save, { registry, sessions }));
  expect(saved.variables.gio).toMatchObject([
    { 'Sản phẩm': 'Áo thun', SL: '2' },
    { 'Sản phẩm': 'Mũ lưỡi trai', SL: '1' },
  ]);
  const tried = await rec.quiet(() =>
    tryStep(request, check, { registry, sessions, variables: saved.variables }),
  );
  expect(tried.result.status).toBe('passed');

  const recorded = await rec.stop();
  expect(recorded).toHaveLength(6);
  await sessions.closeAll();
  return TestCaseSchema.parse({
    ...request.testCase,
    name: 'Giỏ hàng',
    steps: [...recorded, save, check],
  });
}

const run = (testCase: TestCase) =>
  runTestCase(
    {
      runId: 'cart',
      testCase,
      env: {
        id: 'demo',
        name: 'Demo',
        baseUrl: site.url,
        variables: {},
        secretNames: [],
        apps: {},
        type: 'other',
        protected: false,
      },
    },
    { registry, browser },
  );

describe('cart journey recorded with its own expectation [K-07, P-11]', () => {
  it('passes on the correct shop and fails by the exact gap when VAT is wrong', async () => {
    const testCase = await recordCart();
    const good = await run(testCase);
    expect(good.steps.map((s) => s.error?.message).filter(Boolean)).toEqual([]);
    expect(good.status).toBe('passed');

    // The same test against the shop with the deliberate bug (VAT before the discount).
    const broken = TestCaseSchema.parse({
      ...testCase,
      steps: testCase.steps.map((s) =>
        s.action === 'goto' ? { ...s, params: { url: '/shop.html?bug=vat' } } : s,
      ),
    });
    const bad = await run(broken);
    expect(bad.status).toBe('failed');
    const error = bad.steps.at(-1)?.error;
    expect(error).toMatchObject({ code: 'ASSERTION_FAILED' });
    // 380.000 → 342.000 → +8% + 30.000 = 399.360 expected; the shop shows 3.040 more.
    expect(Number(error?.details?.expected)).toBe(399_360);
    expect(Number(error?.details?.actual) - Number(error?.details?.expected)).toBe(3_040);
  });
});
