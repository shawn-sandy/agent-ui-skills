import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openPage, expectNoAxeViolations, focusMatches } from './support.js';

const ROOT = '.auk-tabs';
const TABS = `${ROOT} [role="tablist"] [role="tab"]`;

/** Snapshot of the tab set: which tab is selected, focused, tabbable; which panels show. */
function state(page: Page) {
  return page.evaluate((sel) => {
    const tabs = Array.from(document.querySelectorAll(sel));
    return {
      selected: tabs.map((t) => t.getAttribute('aria-selected')),
      tabindex: tabs.map((t) => t.getAttribute('tabindex')),
      focused: tabs.indexOf(document.activeElement as Element),
      panelsShown: tabs.map((t) => {
        const p = document.getElementById(t.getAttribute('aria-controls') ?? '');
        return !!p && !p.hidden;
      }),
    };
  }, TABS);
}

const only = (n: number, i: number, on: string, off: string) =>
  Array.from({ length: n }, (_, k) => (k === i ? on : off));

async function expectSelected(page: Page, i: number) {
  const s = await state(page);
  const n = s.selected.length;
  expect(s.selected).toEqual(only(n, i, 'true', 'false'));
  expect(s.tabindex).toEqual(only(n, i, '0', '-1'));
  expect(s.panelsShown).toEqual(only(n, i, 'yes', 'no').map((v) => v === 'yes'));
  expect(s.focused).toBe(i);
}

test.beforeEach(async ({ page }, info) => {
  await openPage(page, info, 'ui-tabs');
});

test('tabs: roles, the tab/panel id pairing and the initial roving state', async ({ page }) => {
  const r = await page.evaluate((sel) => {
    const root = document.querySelector('.auk-tabs')!;
    const list = root.querySelector('[role="tablist"]');
    const tabs = Array.from(document.querySelectorAll(sel));
    return {
      listNamed: !!(list?.getAttribute('aria-label') || list?.getAttribute('aria-labelledby')),
      pairs: tabs.map((t) => {
        const panel = document.getElementById(t.getAttribute('aria-controls') ?? '');
        return {
          tabId: !!t.id,
          panelRole: panel?.getAttribute('role'),
          labelledBack: panel?.getAttribute('aria-labelledby') === t.id,
          panelTabindex: panel?.getAttribute('tabindex'),
        };
      }),
      selected: tabs.filter((t) => t.getAttribute('aria-selected') === 'true').length,
      zero: tabs.filter((t) => t.getAttribute('tabindex') === '0').length,
    };
  }, TABS);
  expect(r.listNamed).toBe(true);
  expect(r.pairs.length).toBeGreaterThanOrEqual(2);
  for (const p of r.pairs) {
    expect(p).toEqual({ tabId: true, panelRole: 'tabpanel', labelledBack: true, panelTabindex: '0' });
  }
  expect(r.selected).toBe(1);
  expect(r.zero).toBe(1);
});

test('tabs: arrow keys select and wrap, Home and End jump', async ({ page }) => {
  const tabs = page.locator(TABS);
  const n = await tabs.count();
  await tabs.first().click();
  await expectSelected(page, 0);
  await page.keyboard.press('ArrowRight');
  await expectSelected(page, 1);
  await page.keyboard.press('ArrowLeft');
  await expectSelected(page, 0);
  await page.keyboard.press('ArrowLeft');
  await expectSelected(page, n - 1);
  await page.keyboard.press('ArrowRight');
  await expectSelected(page, 0);
  await page.keyboard.press('End');
  await expectSelected(page, n - 1);
  await page.keyboard.press('Home');
  await expectSelected(page, 0);
});

test('tabs: under dir="rtl" ArrowRight moves to the previous tab', async ({ page }) => {
  await page.locator(ROOT).first().evaluate((el) => el.setAttribute('dir', 'rtl'));
  const tabs = page.locator(TABS);
  const n = await tabs.count();
  await tabs.nth(1).click();
  await expectSelected(page, 1);
  await page.keyboard.press('ArrowRight');
  await expectSelected(page, 0);
  await page.keyboard.press('ArrowLeft');
  await expectSelected(page, 1);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expectSelected(page, n - 1);
});

test('tabs: one Tab stop for the row; the next Tab reaches the selected panel', async ({ page }) => {
  const tabs = page.locator(TABS);
  await tabs.first().click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Tab');
  const panelId = await tabs.nth(1).getAttribute('aria-controls');
  expect(await focusMatches(page, `[id="${panelId}"]`)).toBe(true);
  await page.keyboard.press('Shift+Tab');
  expect(await focusMatches(page, `${TABS}[aria-selected="true"]`)).toBe(true);
});

test('tabs: axe finds no WCAG A/AA violations', async ({ page }) => {
  await expectNoAxeViolations(page);
});
