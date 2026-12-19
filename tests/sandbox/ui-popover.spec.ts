import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openPage, expectNoAxeViolations, entryFor, focusMatches, focusInside, focused, focusOutlineWidth } from './support.js';

/** The first trigger on the page that sits outside any popover, and its popover. */
async function firstPair(page: Page) {
  const ids = await page.evaluate(() => {
    const t = Array.from(document.querySelectorAll('[popovertarget]')).find(
      (el) => !el.closest('[popover]') && el.getAttribute('popovertargetaction') !== 'hide',
    );
    if (!t) return null;
    if (!t.id) t.id = 'sandbox-trigger';
    return { trigger: t.id, popover: t.getAttribute('popovertarget')! };
  });
  expect(ids, 'a popovertarget trigger outside the popover').not.toBeNull();
  return {
    trigger: `[id="${ids!.trigger}"]`,
    popover: `[id="${ids!.popover}"]`,
  };
}

const isOpen = (page: Page, sel: string) => page.locator(sel).evaluate((el) => el.matches(':popover-open'));

test.beforeEach(async ({ page }, info) => {
  await openPage(page, info, 'ui-popover');
});

test('popover: role="group", named by its own heading, with the auk class', async ({ page }) => {
  const { popover } = await firstPair(page);
  const p = await page.locator(popover).evaluate((el) => {
    const id = el.getAttribute('aria-labelledby') ?? '';
    const h = id ? document.getElementById(id) : null;
    return {
      hasClass: el.classList.contains('auk-popover'),
      role: el.getAttribute('role') ?? (el.tagName === 'DIALOG' ? 'dialog' : null),
      mode: el.getAttribute('popover'),
      named: !!h && el.contains(h) && (h.textContent ?? '').trim() !== '',
    };
  });
  expect(p.hasClass).toBe(true);
  expect(['group', 'dialog']).toContain(p.role);
  expect(['auto', 'manual', '']).toContain(p.mode);
  expect(p.named).toBe(true);
});

test('popover: aria-expanded on the trigger tracks the real open state', async ({ page }) => {
  const { trigger, popover } = await firstPair(page);
  await expect(page.locator(trigger)).toHaveAttribute('aria-expanded', 'false');
  await page.locator(trigger).focus();
  await page.keyboard.press('Enter');
  expect(await isOpen(page, popover)).toBe(true);
  await expect(page.locator(trigger)).toHaveAttribute('aria-expanded', 'true');
});

test('popover: a popover with an initial-focus target takes focus when opened from the keyboard', async ({ page }, info) => {
  const e = entryFor(info, 'ui-popover');
  test.skip(!e.focusOnOpen, 'page declares no initial-focus target');
  const { trigger, popover } = await firstPair(page);
  await page.locator(trigger).focus();
  await page.keyboard.press('Enter');
  expect(await isOpen(page, popover)).toBe(true);
  expect(await focusInside(page, popover), `focus stayed on ${await focused(page)}`).toBe(true);
  expect(await focusOutlineWidth(page), 'keyboard-opened popover shows a focus ring').toBeGreaterThan(0);
});

test('popover: Escape closes an auto popover and focus returns to its trigger', async ({ page }) => {
  const { trigger, popover } = await firstPair(page);
  const mode = await page.locator(popover).getAttribute('popover');
  test.skip(mode === 'manual', 'manual popovers ignore Escape by contract');
  await page.locator(trigger).focus();
  await page.keyboard.press('Enter');
  expect(await isOpen(page, popover)).toBe(true);
  await page.keyboard.press('Escape');
  expect(await isOpen(page, popover)).toBe(false);
  await expect(page.locator(trigger)).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => focusMatches(page, trigger)).toBe(true);
});

test('popover: non-modal - no backdrop scrim, and the page behind stays usable', async ({ page }, info) => {
  const e = entryFor(info, 'ui-popover');
  const { trigger, popover } = await firstPair(page);
  await page.locator(trigger).click();
  expect(await isOpen(page, popover)).toBe(true);
  const scrim = await page.locator(popover).evaluate((el) => getComputedStyle(el, '::backdrop').backgroundColor);
  expect(['rgba(0, 0, 0, 0)', 'transparent']).toContain(scrim);
  expect(await page.evaluate(() => document.querySelector(':modal'))).toBeNull();
  test.skip(!e.behind, 'page declares no control behind the popover');
  await page.locator(e.behind!).evaluate((el) => {
    el.addEventListener('click', () => el.setAttribute('data-sandbox-clicked', 'yes'), { once: true });
  });
  await page.locator(e.behind!).click();
  await expect(page.locator(e.behind!)).toHaveAttribute('data-sandbox-clicked', 'yes');
});

test('popover: axe finds no WCAG A/AA violations, closed and open', async ({ page }) => {
  await expectNoAxeViolations(page);
  const { trigger } = await firstPair(page);
  await page.locator(trigger).click();
  await expectNoAxeViolations(page);
});
