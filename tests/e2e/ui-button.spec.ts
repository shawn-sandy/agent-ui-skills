import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { demoUrl, activeId, tabTo, focusOutlineWidth } from './support.js';

test.beforeEach(async ({ page }) => {
  await page.goto(demoUrl('ui-button'));
});

test('1.4.3 Contrast (Minimum): every variant and the unavailable state pass', async ({ page }) => {
  const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  expect(results.violations.map((v) => v.nodes.map((n) => n.html))).toEqual([]);
});

test('2.1.1 Keyboard: Enter activates an available button', async ({ page }) => {
  expect(await tabTo(page, 'primary')).toBeGreaterThan(0);
  await page.keyboard.press('Enter');
  await expect(page.locator('#log')).toHaveAttribute('data-count', '1');
  await page.keyboard.press('Space');
  await expect(page.locator('#log')).toHaveAttribute('data-count', '2');
});

test('2.1.1 Keyboard: an unavailable button is reachable by Tab', async ({ page }) => {
  expect(await tabTo(page, 'unavailable')).toBeGreaterThan(0);
  await expect(page.locator('#unavailable')).toHaveAttribute('aria-disabled', 'true');
});

test('2.1.1 Keyboard: an unavailable button does not fire on Enter or Space', async ({ page }) => {
  expect(await tabTo(page, 'unavailable')).toBeGreaterThan(0);
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(page.locator('#log')).toHaveAttribute('data-count', '0');
});

// Records whether the form actually submitted: a window listener runs after every
// listener on the form, so it sees the final defaultPrevented. It then cancels, so a
// real submission is recorded without navigating away from the demo.
async function watchSubmits(page: Page) {
  await page.evaluate(() => {
    (window as any).__submits = 0;
    window.addEventListener('submit', (event) => {
      if (!event.defaultPrevented) (window as any).__submits += 1;
      event.preventDefault();
    });
  });
}
const submits = (page: Page) => page.evaluate(() => (window as any).__submits as number);

test('2.1.1 Keyboard: an unavailable submit button does not submit its form on click', async ({ page }) => {
  await watchSubmits(page);
  // force: Playwright counts aria-disabled as not enabled and would wait forever. The
  // mouse still goes down and up at the button's centre.
  await page.locator('#unavailableSubmit').click({ force: true });
  // A scripted click too, which no CSS can intercept.
  await page.locator('#unavailableSubmit').evaluate((el: HTMLElement) => el.click());
  expect(await submits(page)).toBe(0);
});

test('2.1.1 Keyboard: an unavailable submit button does not submit its form on Enter or Space', async ({ page }) => {
  await watchSubmits(page);
  await page.locator('#unavailableSubmit').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  expect(await submits(page)).toBe(0);
});

test('2.1.1 Keyboard: Enter in a text field does not submit through an unavailable default button', async ({ page }) => {
  await watchSubmits(page);
  await page.locator('#email').fill('reader@example.com');
  await page.locator('#email').press('Enter');
  expect(await submits(page)).toBe(0);
});

test('4.1.2 Name, Role, Value: an unavailable button still takes the pointer, so its cursor and title show', async ({ page }) => {
  const unavailable = page.locator('#unavailable');
  expect(await unavailable.evaluate((el) => getComputedStyle(el).pointerEvents)).not.toBe('none');
  // Hit-testing the centre lands on the button itself, so hover, the not-allowed
  // cursor and a title tooltip all reach it.
  const box = (await unavailable.boundingBox())!;
  const hit = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.closest('button')?.id ?? null,
    [box.x + box.width / 2, box.y + box.height / 2],
  );
  expect(hit).toBe('unavailable');
  await unavailable.hover();
  expect(await unavailable.evaluate((el) => el.matches(':hover'))).toBe(true);
  expect(await unavailable.evaluate((el) => getComputedStyle(el).cursor)).toBe('not-allowed');
  // A pointer click is still inert. force for the same reason as above.
  await unavailable.click({ force: true });
  await expect(page.locator('#log')).toHaveAttribute('data-count', '0');
});

test('2.4.7 Focus Visible: every variant draws a focus ring', async ({ page }) => {
  for (const id of ['primary', 'secondary', 'destructive', 'unavailable', 'iconOnly']) {
    await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
    await page.evaluate(() => window.scrollTo(0, 0));
    expect(await tabTo(page, id), `never reached ${id}`).toBeGreaterThan(0);
    expect(await activeId(page)).toBe(id);
    expect(await focusOutlineWidth(page), `${id} has no focus ring`).toBeGreaterThan(0);
  }
});

test('2.5.8 Target Size (Minimum): the default size clears 24 by 24', async ({ page }) => {
  // The criterion's own bound, and the floor skills/ui-theme/references/auk.tokens.json
  // records for --auk-button-min-size. The shipped 2.75rem clears it by a wide margin.
  for (const id of ['primary', 'secondary', 'destructive', 'iconOnly']) {
    const box = await page.locator(`#${id}`).boundingBox();
    expect(box, `${id} has no box`).not.toBeNull();
    expect(box!.width, `${id} width`).toBeGreaterThanOrEqual(24);
    expect(box!.height, `${id} height`).toBeGreaterThanOrEqual(24);
  }
});

test('2.5.8 Target Size (Minimum): the default size keeps 44 by 44 when the root font is below 16px', async ({ page }) => {
  // A bare 2.75rem is 27.5px at a 10px root font. The fallback holds a 44px floor.
  await page.evaluate(() => (document.documentElement.style.fontSize = '10px'));
  for (const id of ['primary', 'secondary', 'destructive', 'iconOnly']) {
    const box = (await page.locator(`#${id}`).boundingBox())!;
    expect(box.width, `${id} width`).toBeGreaterThanOrEqual(44);
    expect(box.height, `${id} height`).toBeGreaterThanOrEqual(44);
  }
});

test('2.3.3 Animation from Interactions: the hover transition is off when a reader asks for less motion', async ({ page }) => {
  // The floor auk.tokens.json records for --auk-button-transition-duration. The
  // reference keeps the transition inside the no-preference guard, so a reader who
  // asked for less motion gets none however the duration is themed - read from
  // computed styles under both settings rather than trusted from the css text.
  const duration = () => page.locator('#primary').evaluate((el) => getComputedStyle(el).transitionDuration);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(await duration()).toBe('0.12s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await duration()).toBe('0s');
});

test('4.1.2 Name, Role, Value: an icon-only button still has a name', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Close', exact: true })).toBeVisible();
  // The glyph itself contributes nothing to the name.
  await expect(page.locator('#iconOnly [data-part="icon"]')).toHaveAttribute('aria-hidden', 'true');
});

test('4.1.2 Name, Role, Value: unavailable is exposed without leaving the tab order', async ({ page }) => {
  const unavailable = page.getByRole('button', { name: 'Saving...' });
  await expect(unavailable).toHaveAttribute('aria-disabled', 'true');
  // The native attribute would remove it from the tree's focusable set entirely.
  await expect(unavailable).not.toHaveAttribute('disabled', /.*/);
});
