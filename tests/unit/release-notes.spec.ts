/**
 * scripts/release-notes.mjs pulls one version's section out of CHANGELOG.md for the
 * release workflow's draft release. It runs against a fixture changelog written here,
 * never the real CHANGELOG.md.
 */
import { afterAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { extractReleaseNotes } from '../../scripts/release-notes.mjs';

const SCRIPT = resolve(import.meta.dirname, '../../scripts/release-notes.mjs');

const FIXTURE = `# Changelog

All notable changes to this project are documented here.

## [Unreleased]

- Nothing yet.

## [1.0.0-rc.1] - 2027-01-20

### Added

- Release candidate.

## [0.1.0] - 2026-12-19

### Added

- Nine UI component skills.
- The ui-theme role properties.

### Notes

0.x shipped under the old name, agent-ui-skills.

[Unreleased]: https://github.com/shawn-sandy/auk/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/shawn-sandy/auk/releases/tag/v0.1.0
`;

const tmp = mkdtempSync(join(tmpdir(), 'release-notes-'));
const file = join(tmp, 'CHANGELOG.md');
writeFileSync(file, FIXTURE);
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe('extractReleaseNotes', () => {
  it('returns the section body up to the link references', () => {
    expect(extractReleaseNotes(FIXTURE, '0.1.0')).toBe(
      '### Added\n\n- Nine UI component skills.\n- The ui-theme role properties.\n\n### Notes\n\n0.x shipped under the old name, agent-ui-skills.',
    );
  });

  it('stops at the next version heading', () => {
    expect(extractReleaseNotes(FIXTURE, '1.0.0-rc.1')).toBe('### Added\n\n- Release candidate.');
  });

  it('matches the version exactly, not as a prefix or pattern', () => {
    expect(extractReleaseNotes(FIXTURE, '0.1')).toBeNull();
    expect(extractReleaseNotes(FIXTURE, '0x1x0')).toBeNull();
    expect(extractReleaseNotes(FIXTURE, '1.0.0')).toBeNull();
  });

  it('returns null for an absent version', () => {
    expect(extractReleaseNotes(FIXTURE, '9.9.9')).toBeNull();
  });
});

describe('the command line (local dry run of the workflow step)', () => {
  const run = (...args: string[]) =>
    execFileSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', stdio: 'pipe' });

  it('prints the notes for a version present in the changelog', () => {
    const out = run('0.1.0', file);
    console.log(`--- tag v0.1.0, release notes ---\n${out}--- end ---`);
    expect(out).toMatch(/^### Added\n/);
    expect(out).not.toContain('[0.1.0]:');
  });

  it('fails clearly when the version has no section', () => {
    try {
      run('9.9.9', file);
      expect.unreachable('should have exited non-zero');
    } catch (err) {
      const e = err as { status: number; stderr: string };
      expect(e.status).toBe(1);
      expect(e.stderr).toContain('no "## [9.9.9]" section');
    }
  });
});
