/**
 * scripts/bump-version.mjs sets one version across the three manifests that
 * tests/integration/manifests.spec.ts requires to agree. It runs on temp copies here,
 * never on the real files, and must change the version line and nothing else.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { MANIFESTS, bumpVersion, isSemver } from '../../scripts/bump-version.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
const SCRIPT = resolve(ROOT, 'scripts/bump-version.mjs');

let tmp: string;
const read = (f: string) => readFileSync(join(tmp, f), 'utf8');
const snapshot = () => Object.fromEntries(MANIFESTS.map((f: string) => [f, read(f)]));

beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), 'bump-version-'));
  for (const f of MANIFESTS) {
    mkdirSync(dirname(join(tmp, f)), { recursive: true });
    copyFileSync(resolve(ROOT, f), join(tmp, f));
  }
});

afterEach(() => rmSync(tmp, { recursive: true, force: true }));

describe('bumpVersion', () => {
  it('changes only the version line in each of the three manifests', () => {
    const before = snapshot();
    // A target that never equals the version the real manifests hold, so this keeps
    // passing after any release bump.
    const current = JSON.parse(before[MANIFESTS[0]]).version;
    const target = current === '98.76.54' ? '98.76.55' : '98.76.54';
    const result = bumpVersion(target, tmp);
    expect(result.map((r: { file: string }) => r.file)).toEqual(MANIFESTS);
    for (const f of MANIFESTS) {
      const a = before[f].split('\n');
      const b = read(f).split('\n');
      expect(b.length).toBe(a.length);
      const diff = a.map((line: string, i: number) => [line, b[i]]).filter(([x, y]: string[]) => x !== y);
      expect(diff).toHaveLength(1);
      expect(diff[0][1]).toMatch(new RegExp(`^\\s*"version": "${target.replaceAll('.', '\\.')}",?$`));
      expect(diff[0][1].replace(target, JSON.parse(before[f]).version)).toBe(diff[0][0]);
      expect(read(f).endsWith('\n')).toBe(before[f].endsWith('\n'));
      expect(JSON.parse(read(f)).version).toBe(target);
    }
  });

  it('accepts a prerelease version', () => {
    bumpVersion('1.0.0-rc.1', tmp);
    for (const f of MANIFESTS) expect(JSON.parse(read(f)).version).toBe('1.0.0-rc.1');
  });

  it('reports an unchanged file when the version already matches', () => {
    const current = JSON.parse(read('package.json')).version;
    const result = bumpVersion(current, tmp);
    expect(result.every((r: { changed: boolean }) => !r.changed)).toBe(true);
  });

  it.each(['1.0', 'v1.0.0', '01.0.0', '1.0.0-', '1.0.0+build.1', '1.0.0-rc..1', '', 'latest'])(
    'rejects "%s" and writes nothing',
    (bad) => {
      const before = snapshot();
      expect(() => bumpVersion(bad, tmp)).toThrow(/not a semver version/);
      expect(snapshot()).toEqual(before);
    },
  );

  it('writes nothing when a manifest is missing', () => {
    rmSync(join(tmp, '.codex-plugin/plugin.json'));
    const pkg = read('package.json');
    expect(() => bumpVersion('0.2.0', tmp)).toThrow(/missing manifest.*\.codex-plugin\/plugin\.json/);
    expect(read('package.json')).toBe(pkg);
  });
});

describe('isSemver', () => {
  it.each(['0.0.0', '1.2.3', '10.20.30', '1.0.0-alpha', '1.0.0-0.3.7', '1.0.0-x-y.1'])(
    'accepts %s',
    (v) => expect(isSemver(v)).toBe(true),
  );
});

describe('the command line', () => {
  const run = (...args: string[]) =>
    execFileSync(process.execPath, [SCRIPT, ...args], { cwd: tmp, encoding: 'utf8', stdio: 'pipe' });

  it('prints each change', () => {
    const from = JSON.parse(read('package.json')).version;
    const to = from === '9.9.9' ? '9.9.10' : '9.9.9';
    expect(run(to)).toBe(MANIFESTS.map((f: string) => `${f}: ${from} -> ${to}\n`).join(''));
  });

  it('exits non-zero on a bad version', () => {
    expect(() => run('1.0')).toThrow();
  });

  it('exits non-zero with no argument', () => {
    expect(() => run()).toThrow();
  });
});
