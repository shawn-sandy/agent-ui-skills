#!/usr/bin/env node
/**
 * Print the CHANGELOG.md section for one version, for the release workflow.
 *
 *   node scripts/release-notes.mjs <version> [changelog-path]
 *
 * The section starts at a `## [<version>]` heading (anything may follow the closing
 * bracket, such as ` - 2027-02-08`) and runs to the next `## ` heading or a
 * link-reference block at the end of the file. Exits 1 when the heading is absent
 * or the section is empty.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Return the body of the `## [version]` section, trimmed, or null if absent. */
export function extractReleaseNotes(changelog, version) {
  const lines = changelog.replace(/\r\n/g, '\n').split('\n');
  const heading = new RegExp(`^##\\s+\\[${escape(version)}\\](?:\\s|$)`);
  const start = lines.findIndex((l) => heading.test(l));
  if (start === -1) return null;
  const body = [];
  for (const line of lines.slice(start + 1)) {
    if (/^##\s/.test(line) || /^#\s/.test(line)) break;
    if (/^\[[^\]]+\]:\s*\S/.test(line)) break; // link references at the foot of the file
    body.push(line);
  }
  return body.join('\n').trim();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [version, file = 'CHANGELOG.md'] = process.argv.slice(2);
  if (!version) {
    console.error('usage: node scripts/release-notes.mjs <version> [changelog-path]');
    process.exit(2);
  }
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    console.error(`release-notes: cannot read ${file}`);
    process.exit(1);
  }
  const notes = extractReleaseNotes(text, version);
  if (notes === null) {
    console.error(`release-notes: no "## [${version}]" section in ${file}`);
    process.exit(1);
  }
  if (!notes) {
    console.error(`release-notes: the "## [${version}]" section in ${file} is empty`);
    process.exit(1);
  }
  process.stdout.write(`${notes}\n`);
}
