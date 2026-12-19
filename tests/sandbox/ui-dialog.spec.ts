import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openPage, expectNoAxeViolations, focusInside, focusMatches, focused, focusOutlineWidth } from './support.js';

const OPENER = '[data-dialog-open]';

/** The dialog the first opener names, as a CSS selector. */
async function dialogSel(page: Page): Promise<string> {
  const id = await page.locator(OPENER).first().getAttribute('data-dialog-open');
  expect(id, 'an opener names its dialog').toBeTruthy();
  return `dialog#${id}`;
}

const isOpen = (page: Page, sel: string) =>
  page.locator(sel).evaluate((d) => (d as HTMLDialogElement).open && d.matches(':modal'));

/** Tab to the first opener from the top of the page, as a keyboard user would. */
async function tabToOpener(page: Page): Promise<boolean> {
  for (let i = 0; i < 25; i += 1) {
    await page.keyboard.press('Tab');
    if (await focusMatches(page, OPENER)) return true;
  }
  return false;
}

test.beforeEach(async ({ page }, info) => {
  await openPage(page, info, 'ui-dialog');
});

test('dialog: native <dialog> with the auk class, named by its own heading, no hand-written role', async ({ page }) => {
  const sel = await dialogSel(page);
  const d = await page.locator(sel).evaluate((el) => {
    const labelId = el.getAttribute('aria-labelledby') ?? '';
    const heading = labelId ? document.getElementById(labelId) : null;
    return {
      tag: el.tagName.toLowerCase(),
      hasClass: el.classList.contains('auk-dialog'),
      role: el.getAttribute('role'),
      ariaModal: el.getAttribute('aria-modal'),
      headingInside: !!heading && el.contains(heading),
      headingText: (heading?.textContent ?? '').trim(),
      parts: ['header', 'body', 'footer'].filter((p) => el.querySelector(`[data-part="${p}"]`)),
    };
  });
  expect(d).toMatchObject({ tag: 'dialog', hasClass: true, role: null, ariaModal: null, headingInside: true });
  expect(d.headingText).not.toBe('');
  expect(d.parts).toContain('header');
  expect(d.parts).toContain('body');
});

test('dialog: opens modally from data-dialog-open by keyboard and moves focus in', async ({ page }) => {
  const sel = await dialogSel(page);
  expect(await tabToOpener(page)).toBe(true);
  await page.keyboard.press('Enter');
  expect(await isOpen(page, sel)).toBe(true);
  expect(await focusInside(page, sel)).toBe(true);
  expect(await focusOutlineWidth(page), 'keyboard-opened dialog shows a focus ring').toBeGreaterThan(0);
});

test('dialog: initial focus lands on the safe choice, not the header close control', async ({ page }) => {
  const sel = await dialogSel(page);
  await page.locator(OPENER).first().click();
  expect(await isOpen(page, sel)).toBe(true);
  // The safe choice is the footer control that dismisses the dialog (it carries
  // data-dialog-close). Asserting where focus lands, not only where it must not, also
  // rejects a page that autofocuses the destructive action.
  const onSafeChoice = await focusMatches(page, `${sel} [data-part="footer"] [data-dialog-close]`);
  expect(onSafeChoice, `focus landed on ${await focused(page)}`).toBe(true);
});

test('dialog: Escape closes it and focus returns to the opener', async ({ page }) => {
  const sel = await dialogSel(page);
  const opener = page.locator(OPENER).first();
  await opener.click();
  await page.keyboard.press('Escape');
  expect(await isOpen(page, sel)).toBe(false);
  await expect.poll(() => focusMatches(page, OPENER), { timeout: 2000 }).toBe(true);
});

test('dialog: a data-dialog-close control closes it and focus returns to the opener', async ({ page }) => {
  const sel = await dialogSel(page);
  await page.locator(OPENER).first().click();
  await page.locator(`${sel} [data-dialog-close]`).first().click();
  expect(await isOpen(page, sel)).toBe(false);
  await expect.poll(() => focusMatches(page, OPENER), { timeout: 2000 }).toBe(true);
});

test('dialog: Tab stays inside the open dialog', async ({ page }) => {
  const sel = await dialogSel(page);
  await page.locator(OPENER).first().click();
  for (let i = 0; i < 10; i += 1) {
    await page.keyboard.press('Tab');
    const where = await page.evaluate((s) => {
      const el = document.activeElement;
      if (!el || el === document.body) return 'body';
      return document.querySelector(s)!.contains(el) ? 'inside' : 'behind';
    }, sel);
    // Chromium's wrap point for a modal is the inert body, which is not page content.
    expect(where).not.toBe('behind');
  }
});

test('dialog: a drag from content released on the backdrop does not close it; a backdrop click does', async ({ page }) => {
  const sel = await dialogSel(page);
  await page.locator(OPENER).first().click();
  const body = await page.locator(`${sel} [data-part="body"]`).boundingBox();
  expect(body).not.toBeNull();
  await page.mouse.move(body!.x + 5, body!.y + body!.height / 2);
  await page.mouse.down();
  await page.mouse.move(3, 3, { steps: 5 });
  await page.mouse.up();
  expect(await isOpen(page, sel)).toBe(true);

  await page.mouse.move(3, 3);
  await page.mouse.down();
  await page.mouse.up();
  expect(await isOpen(page, sel)).toBe(false);
});

test('dialog: axe finds no WCAG A/AA violations, closed and open', async ({ page }) => {
  await expectNoAxeViolations(page);
  await page.locator(OPENER).first().click();
  await expectNoAxeViolations(page);
});
