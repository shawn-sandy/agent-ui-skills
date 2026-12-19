#!/usr/bin/env node
/**
 * Set one version across the three manifests that must agree on it
 * (tests/integration/manifests.spec.ts): package.json, .claude-plugin/plugin.json and
 * .codex-plugin/plugin.json.
 *
 *   node scripts/bump-version.mjs <x.y.z[-prerelease]>
 *
 * Only the top-level "version" value is rewritten, in place, so each file keeps its
 * own indentation, key order and trailing newline. Every file is read and checked
 * before any is written: a missing file or a missing version field changes nothing.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const MANIFESTS = ['package.json', '.claude-plugin/plugin.json', '.codex-plugin/plugin.json'];

// semver.org 2.0.0 core plus an optional pre-release; build metadata is not accepted.
const NUM = '(?:0|[1-9]\\d*)';
const PRE_ID = '(?:0|[1-9]\\d*|\\d*[a-zA-Z-][0-9a-zA-Z-]*)';
const SEMVER = new RegExp(`^${NUM}\\.${NUM}\\.${NUM}(?:-${PRE_ID}(?:\\.${PRE_ID})*)?$`);

export function isSemver(version) {
  return typeof version === 'string' && SEMVER.test(version);
}

// The first "version" line in the file is taken as the top-level one; re-parsing after
// the rewrite confirms that only the top-level value changed.
const VERSION_LINE = /^(\s*"version"\s*:\s*")([^"\\]*)(")/m;

function rewrite(text, version, file) {
  const before = JSON.parse(text);
  if (typeof before.version !== 'string') throw new Error(`${file}: no top-level "version" string`);
  const match = VERSION_LINE.exec(text);
  if (!match || match[2] !== before.version) {
    throw new Error(`${file}: could not locate the top-level "version" line`);
  }
  const next = text.slice(0, match.index) + match[1] + version + match[3] +
    text.slice(match.index + match[0].length);
  const after = JSON.parse(next);
  if (after.version !== version || JSON.stringify({ ...after, version: before.version }) !== JSON.stringify(before)) {
    throw new Error(`${file}: rewriting the version would change more than the version`);
  }
  return { from: before.version, text: next };
}

/**
 * Set `version` in every manifest under `root`. Returns one entry per file:
 * { file, from, to, changed }. Throws, writing nothing, on a bad version, a missing
 * file or a file without a top-level version.
 */
export function bumpVersion(version, root = process.cwd()) {
  if (!isSemver(version)) {
    throw new Error(`"${version}" is not a semver version (expected x.y.z or x.y.z-prerelease)`);
  }
  const missing = MANIFESTS.filter((f) => !existsSync(resolve(root, f)));
  if (missing.length) throw new Error(`missing manifest(s): ${missing.join(', ')}`);

  const plans = MANIFESTS.map((file) => {
    const path = resolve(root, file);
    const { from, text } = rewrite(readFileSync(path, 'utf8'), version, file);
    return { file, path, from, text };
  });
  return plans.map(({ file, path, from, text }) => {
    const changed = from !== version;
    if (changed) writeFileSync(path, text);
    return { file, from, to: version, changed };
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [version, ...rest] = process.argv.slice(2);
  if (!version || rest.length) {
    console.error('usage: node scripts/bump-version.mjs <x.y.z[-prerelease]>');
    process.exit(2);
  }
  try {
    for (const r of bumpVersion(version)) {
      console.log(r.changed ? `${r.file}: ${r.from} -> ${r.to}` : `${r.file}: already ${r.to}`);
    }
  } catch (err) {
    console.error(`bump-version: ${err.message}`);
    process.exit(1);
  }
}
