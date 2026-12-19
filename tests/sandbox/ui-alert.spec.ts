import { test, expect } from '@playwright/test';
import { openPage, expectNoAxeViolations, entryFor, focusMatches } from './support.js';

const PAIRING: Record<string, [string, string]> = {
  error: ['alert', 'assertive'],
  warning: ['status', 'polite'],
  success: ['status', 'polite'],
  info: ['status', 'polite'],
};

test.beforeEach(async ({ page }, info) => {
  await openPage(page, info, 'ui-alert');
});

test('alert: every region carries the role and politeness paired to its variant', async ({ page }) => {
  const regions = await page.locator('.auk-alert').evaluateAll((els) =>
    els.map((el) => ({
      variant: el.getAttribute('data-variant') ?? 'info',
      role: el.getAttribute('role'),
      live: el.getAttribute('aria-live'),
      atomic: el.getAttribute('aria-atomic'),
      hasMessagePart: !!el.querySelector('[data-part="message"]'),
    })),
  );
  expect(regions.length).toBeGreaterThan(0);
  for (const r of regions) {
    expect([r.role, r.live]).toEqual(PAIRING[r.variant]);
    expect(r.atomic).toBe('true');
    expect(r.hasMessagePart).toBe(true);
  }
});

test('alert: the live region is in the document, empty, before the message arrives', async ({ page }, info) => {
  const e = entryFor(info, 'ui-alert');
  // Before: every region exists and is empty. Mark each element so the populated one
  // can be proven to be the same node, not a fresh one built with its content.
  const before = await page.locator('.auk-alert').evaluateAll((els) =>
    els.map((el) => {
      (el as HTMLElement).dataset.sandboxSeen = 'yes';
      return (el.querySelector('[data-part="message"]')?.textContent ?? '').trim();
    }),
  );
  expect(before.length).toBeGreaterThan(0);
  expect(before.every((t) => t === '')).toBe(true);

  await page.locator(e.trigger!).click();
  const populated = page.locator('.auk-alert:has([data-part="message"]:not(:empty))');
  await expect(populated).toHaveCount(1, { timeout: 3000 });
  await expect(populated).toHaveAttribute('data-sandbox-seen', 'yes');
  await expect(populated).toBeVisible();
  // The alert never takes focus.
  expect(await focusMatches(page, e.trigger!)).toBe(true);
});

test('alert: severity is carried by a word and an icon, not by colour alone', async ({ page }) => {
  const parts = await page.locator('.auk-alert').evaluateAll((els) =>
    els.map((el) => ({
      severity: (el.querySelector('[data-part="severity"]')?.textContent ?? '').trim(),
      iconHidden: el.querySelector('[data-part="icon"]')?.getAttribute('aria-hidden'),
    })),
  );
  for (const p of parts) {
    expect(p.severity).not.toBe('');
    expect(p.iconHidden).toBe('true');
  }
});

test('alert: axe finds no WCAG A/AA violations with a message showing', async ({ page }, info) => {
  const e = entryFor(info, 'ui-alert');
  await page.locator(e.trigger!).click();
  await expect(page.locator('.auk-alert:has([data-part="message"]:not(:empty))')).toHaveCount(1);
  await expectNoAxeViolations(page);
});
