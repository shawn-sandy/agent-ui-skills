/**
 * Proves the eval runner's discovery. Sweeps and the eval.sh usage text both read the
 * skill list from evals/*.json, so a skill missing here is a skill no sweep measures -
 * the gap that left ui-compose and ui-video-feed out of the usage text.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { discoverSkills, loadScenarios } from '../../scripts/run-evals.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
const EVALS = resolve(ROOT, 'evals');

const NINE = [
  'ui-alert',
  'ui-box',
  'ui-button',
  'ui-compose',
  'ui-dialog',
  'ui-popover',
  'ui-tabs',
  'ui-theme',
  'ui-video-feed',
];

describe('discovery covers every committed evals file', () => {
  it('finds all nine skills, workflow skills included', () => {
    expect(discoverSkills(EVALS)).toEqual(NINE);
  });

  it('loads scenarios for every skill, each tagged with its skill', () => {
    const scenarios = loadScenarios(EVALS);
    expect([...new Set(scenarios.map((s) => s.skill))].sort()).toEqual(NINE);
    for (const s of scenarios) expect(s.id.startsWith(s.skill + '-')).toBe(true);
  });

  it('gives each skill an obvious, an oblique and an adjacent scenario', () => {
    const scenarios = loadScenarios(EVALS);
    for (const skill of NINE) {
      const kinds = new Set(scenarios.filter((s) => s.skill === skill).map((s) => s.kind));
      expect([...kinds].sort(), skill).toEqual(expect.arrayContaining(['adjacent', 'obvious', 'oblique']));
    }
  });
});

describe('a new evals file joins the sweep without an edit', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'auk-evals-'));
    cpSync(EVALS, dir, { recursive: true });
    writeFileSync(
      join(dir, 'ui-new-thing.json'),
      JSON.stringify({
        skill: 'ui-new-thing',
        scenarios: [{ id: 'ui-new-thing-obvious', kind: 'obvious', expect: 'ui-new-thing', prompt: 'p' }],
      }),
    );
  });

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('lists the new skill', () => {
    expect(discoverSkills(dir)).toEqual([...NINE, 'ui-new-thing'].sort());
  });

  it('runs its scenarios in a full sweep', () => {
    expect(loadScenarios(dir).map((s) => s.id)).toContain('ui-new-thing-obvious');
  });
});

describe('EVAL_SKILLS filtering', () => {
  it('limits a sweep to the named skills', () => {
    const scenarios = loadScenarios(EVALS, new Set(['ui-compose', 'ui-video-feed']));
    expect([...new Set(scenarios.map((s) => s.skill))].sort()).toEqual(['ui-compose', 'ui-video-feed']);
  });

  it('rejects a name with no evals file instead of running an empty sweep', () => {
    expect(() => loadScenarios(EVALS, new Set(['ui-tab']))).toThrow(/no evals file for: ui-tab/);
  });
});
