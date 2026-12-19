/**
 * Cross-framework sandbox: one project per stack, each served from its own build or
 * preview server, plus a `demo` project that runs the same contract checks against
 * the repository's own demos (file://) so a sandbox failure can be classified.
 *
 *   npx playwright test -c playwright.sandbox.config.ts
 *   SANDBOX_STACKS=html,astro npx playwright test -c playwright.sandbox.config.ts
 *   PW_CHANNEL=chrome npx playwright test -c playwright.sandbox.config.ts
 *
 * The pages under sandbox/ are git-ignored and built by an agent from the skills
 * (docs/sandbox.md). Each stack documents its URLs and page hooks in
 * sandbox/<stack>/pages.json; the specs read only that manifest.
 */
import { defineConfig } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const ROOT = import.meta.dirname;

const STACKS = {
  html: {
    port: 4401,
    command: 'python3 -m http.server 4401 --bind 127.0.0.1 --directory sandbox/html',
  },
  react: {
    port: 4402,
    command: 'npm --prefix sandbox/react run preview -- --host 127.0.0.1 --port 4402 --strictPort',
  },
  astro: {
    port: 4403,
    // --ignore-lock keeps `astro preview` in the foreground: Astro 7 otherwise detects
    // an agent session and detaches into a background server, which Playwright reads
    // as the web server exiting early.
    command: 'npm --prefix sandbox/astro run preview -- --host 127.0.0.1 --port 4403 --ignore-lock',
  },
} as const;

type Stack = keyof typeof STACKS;
const wanted = (process.env.SANDBOX_STACKS ?? Object.keys(STACKS).join(','))
  .split(',')
  .map((s) => s.trim())
  .filter((s): s is Stack => s in STACKS);

// Default to Playwright's bundled Chromium so CI semantics stay normal; set
// PW_CHANNEL=chrome to drive an installed Google Chrome instead.
const channel = process.env.PW_CHANNEL || undefined;

export default defineConfig({
  testDir: './tests/sandbox',
  fullyParallel: true,
  reporter: process.env.CI ? 'list' : 'line',
  use: { browserName: 'chromium', channel },
  projects: [
    {
      name: 'demo',
      use: { baseURL: pathToFileURL(resolve(ROOT, 'skills')).href + '/' },
      metadata: { manifest: resolve(ROOT, 'tests/sandbox/demo.pages.json') },
    },
    ...wanted.map((stack) => ({
      name: stack,
      use: { baseURL: `http://127.0.0.1:${STACKS[stack].port}/` },
      metadata: { manifest: resolve(ROOT, 'sandbox', stack, 'pages.json') },
    })),
  ],
  webServer: wanted.map((stack) => ({
    command: STACKS[stack].command,
    // Every stack serves /box/; a bare / can 404 where a stack has no root page.
    url: `http://127.0.0.1:${STACKS[stack].port}/box/`,
    reuseExistingServer: true,
    timeout: 60_000,
    cwd: ROOT,
  })),
});
