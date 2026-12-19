/**
 * Shared helpers for the sandbox suite. Every check here is keyed on the auk DOM
 * contract - `auk-*` classes, `data-*` attributes, roles and ARIA state - never on a
 * demo's own ids, so one suite runs unchanged against every stack. The few page
 * hooks a check needs (which button fails the save, which counter records a submit)
 * come from the stack's pages.json, which the page author writes.
 */
import { expect, test } from '@playwright/test';
import type { Page, TestInfo } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { existsSync, readFileSync } from 'node:fs';

export type Skill = 'ui-box' | 'ui-button' | 'ui-alert' | 'ui-dialog' | 'ui-tabs' | 'ui-popover';

export interface PageEntry {
  /** URL path, resolved against the project's baseURL. */
  path: string;
  /** ui-button: a control to click that puts `unavailable` into aria-disabled. */
  arm?: string;
  /** ui-button: a button that is (or becomes) aria-disabled. */
  unavailable?: string;
  /** ui-button: a text field inside the same form, for implicit submission. */
  field?: string;
  /** ui-button: an element whose text counts the activations that got through. */
  count?: string;
  /** ui-alert: the control that makes a message arrive. */
  trigger?: string;
  /** ui-popover: a control behind the popover that must stay usable. */
  behind?: string;
  /** ui-popover: the author marked one descendant for initial focus (native autofocus). */
  focusOnOpen?: boolean;
}

interface Manifest {
  stack: string;
  pages: Partial<Record<Skill, PageEntry>>;
}

function manifest(info: TestInfo): Manifest {
  const file = info.project.metadata?.manifest as string | undefined;
  if (!file || !existsSync(file)) {
    throw new Error(`no pages.json for project "${info.project.name}" at ${file}; build it first (docs/sandbox.md)`);
  }
  return JSON.parse(readFileSync(file, 'utf8')) as Manifest;
}

/** The manifest entry for `skill`; skips the test when the stack has no page for it. */
export function entryFor(info: TestInfo, skill: Skill): PageEntry {
  const entry = manifest(info).pages[skill];
  test.skip(!entry, `${info.project.name} has no page for ${skill}`);
  return entry as PageEntry;
}

/** Open the skill's page for the current project. */
export async function openPage(page: Page, info: TestInfo, skill: Skill): Promise<PageEntry> {
  const entry = entryFor(info, skill);
  const base = info.project.use.baseURL as string;
  const url = new URL(entry.path.replace(/^\//, ''), base).href;
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(url);
  await page.waitForLoadState('load');
  expect(errors, `uncaught errors on ${url}`).toEqual([]);
  return entry;
}

/** An axe-core WCAG 2.x A/AA scan of the whole page in its current state. */
export async function expectNoAxeViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const summary = results.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
  expect(summary).toEqual([]);
}

/** Describe the focused element: tag, id, classes. */
export function focused(page: Page): Promise<string> {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return 'body';
    return `${el.tagName.toLowerCase()}#${el.id}.${[...el.classList].join('.')}`;
  });
}

/** Whether the focused element matches `selector`. */
export function focusMatches(page: Page, selector: string): Promise<boolean> {
  return page.evaluate((s) => !!document.activeElement?.matches(s), selector);
}

/** Whether the focused element sits inside the element matching `selector`. */
export function focusInside(page: Page, selector: string): Promise<boolean> {
  return page.evaluate((s) => {
    const root = document.querySelector(s);
    const el = document.activeElement;
    return !!root && !!el && el !== root && root.contains(el);
  }, selector);
}

/** Outline width in pixels on the focused element, 0 when it draws none. */
export function focusOutlineWidth(page: Page): Promise<number> {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return 0;
    const style = getComputedStyle(el);
    return style.outlineStyle === 'none' ? 0 : parseFloat(style.outlineWidth) || 0;
  });
}
