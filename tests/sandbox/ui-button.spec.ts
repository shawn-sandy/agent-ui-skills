import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openPage, expectNoAxeViolations, focusMatches, entryFor } from './support.js';

test.beforeEach(async ({ page }, info) => {
  await openPage(page, info, 'ui-button');
});

test('button: every button has a type, and none uses the native disabled attribute', async ({ page }) => {
  const buttons = await page.locator('.auk-button').evaluateAll((els) =>
    els.map((el) => ({ type: el.getAttribute('type'), disabled: el.hasAttribute('disabled') })),
  );
  expect(buttons.length).toBeGreaterThan(0);
  for (const b of buttons) {
    expect(['button', 'submit', 'reset']).toContain(b.type);
    expect(b.disabled).toBe(false);
  }
});

test('button: icon-only buttons carry an aria-label and a hidden glyph', async ({ page }) => {
  const iconOnly = await page.locator('.auk-button[data-icon-only]').evaluateAll((els) =>
    els.map((el) => ({
      label: el.getAttribute('aria-label') ?? '',
      glyphHidden: el.querySelector('[data-part="icon"]')?.getAttribute('aria-hidden') === 'true',
    })),
  );
  for (const b of iconOnly) {
    expect(b.label.trim()).not.toBe('');
    expect(b.glyphHidden).toBe(true);
  }
});

const countOf = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => (el.textContent ?? '').trim());

test('button: an aria-disabled button stays focusable but does not activate or submit', async ({ page }, info) => {
  const e = entryFor(info, 'ui-button');
  test.skip(!e.unavailable || !e.count, 'page declares no unavailable button');
  const unavailable = page.locator(e.unavailable!);
  if (e.arm) await page.locator(e.arm).click();
  await expect(unavailable).toHaveAttribute('aria-disabled', 'true');
  const url = page.url();
  const before = await countOf(page, e.count!);

  // Reachable and focusable while unavailable - native disabled would fail here.
  await unavailable.focus();
  expect(await focusMatches(page, e.unavailable!)).toBe(true);
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  // force: Playwright treats aria-disabled as not actionable and would wait it out.
  await unavailable.click({ force: true });
  if (e.field) {
    await page.locator(e.field).focus();
    await page.keyboard.press('Enter');
  }
  await page.waitForTimeout(150);
  expect(await countOf(page, e.count!)).toBe(before);
  expect(page.url()).toBe(url);
  await expect(unavailable).toHaveAttribute('aria-disabled', 'true');
});

test('button: an aria-disabled button stays in the Tab order', async ({ page }, info) => {
  const e = entryFor(info, 'ui-button');
  test.skip(!e.unavailable, 'page declares no unavailable button');
  if (e.arm) await page.locator(e.arm).click();
  await expect(page.locator(e.unavailable!)).toHaveAttribute('aria-disabled', 'true');
  await page.locator('body').focus();
  let reached = false;
  for (let i = 0; i < 20 && !reached; i += 1) {
    await page.keyboard.press('Tab');
    reached = await focusMatches(page, e.unavailable!);
  }
  expect(reached).toBe(true);
});

test('button: targets measure at least 24 by 24 CSS pixels', async ({ page }) => {
  const sizes = await page.locator('.auk-button').evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect()).map((r) => Math.min(r.width, r.height)),
  );
  for (const s of sizes) expect(s).toBeGreaterThanOrEqual(24);
});

test('button: axe finds no WCAG A/AA violations', async ({ page }) => {
  await expectNoAxeViolations(page);
});
