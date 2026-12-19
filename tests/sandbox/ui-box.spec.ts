import { test, expect } from '@playwright/test';
import { openPage, expectNoAxeViolations } from './support.js';

test.beforeEach(async ({ page }, info) => {
  await openPage(page, info, 'ui-box');
});

test('box: renders with its class, both colours, a declared border and border-box sizing', async ({ page }) => {
  const boxes = await page.locator('.auk-box').evaluateAll((els) =>
    els.map((el) => {
      const s = getComputedStyle(el);
      return {
        display: s.display,
        sizing: s.boxSizing,
        borderStyle: s.borderTopStyle,
        borderWidth: parseFloat(s.borderTopWidth),
        color: s.color,
        bg: s.backgroundColor,
        padding: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft],
        invert: el.getAttribute('data-variant') === 'invert',
      };
    }),
  );
  expect(boxes.length).toBeGreaterThan(0);
  for (const b of boxes) {
    expect(b.display).toBe('block');
    expect(b.sizing).toBe('border-box');
    expect(b.borderStyle).toBe('solid');
    expect(b.borderWidth).toBeGreaterThan(0);
    expect(b.bg).not.toBe('rgba(0, 0, 0, 0)');
    expect(b.color).not.toBe(b.bg);
    expect(new Set(b.padding).size, 'padding is uniform on all four sides').toBe(1);
  }
});

test('box: the invert variant swaps foreground and background together', async ({ page }) => {
  const plain = page.locator('.auk-box:not([data-variant])').first();
  const invert = page.locator('.auk-box[data-variant="invert"]').first();
  await expect(plain).toBeVisible();
  await expect(invert).toBeVisible();
  const read = (l: typeof plain) =>
    l.evaluate((el) => ({ c: getComputedStyle(el).color, bg: getComputedStyle(el).backgroundColor }));
  const [p, i] = [await read(plain), await read(invert)];
  expect(i.c).not.toBe(p.c);
  expect(i.bg).not.toBe(p.bg);
});

test('box: text at twice the size grows the box rather than clipping it', async ({ page }) => {
  // Text inside every box, read before and after the root size doubles. A page that
  // pins its text in pixels never enlarges, so the overflow check below would pass
  // without being exercised; the ratio check makes that a failure instead.
  const sizes = () =>
    page.locator('.auk-box').evaluateAll((els) =>
      els.map((el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
          acceptNode: (n) => ((n.textContent ?? '').trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
        });
        const text = walker.nextNode();
        const host = (text?.parentElement ?? el) as Element;
        return parseFloat(getComputedStyle(host).fontSize);
      }),
    );
  const before = await sizes();
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  const after = await sizes();
  after.forEach((size, i) => {
    expect(size / before[i], `box ${i} text went from ${before[i]}px to ${size}px`).toBeGreaterThanOrEqual(1.9);
  });
  const clipped = await page.locator('.auk-box').evaluateAll((els) =>
    els.filter((el) => el.scrollHeight > el.clientHeight + 1).length,
  );
  expect(clipped).toBe(0);
});

test('box: axe finds no WCAG A/AA violations', async ({ page }) => {
  await expectNoAxeViolations(page);
});
