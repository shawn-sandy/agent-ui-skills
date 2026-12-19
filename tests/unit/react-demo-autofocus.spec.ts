import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SKILLS = resolve(import.meta.dirname, '../../skills');

// The dialog and popover modules read the native autofocus attribute when they open.
// A client-rendered autoFocus prop never writes that attribute, so a projection that
// relies on it opens with focus in the wrong place. The cross-framework sandbox found
// this in both projections; this guard keeps it from coming back.
const demos = readdirSync(SKILLS)
  .map((skill) => join(SKILLS, skill, 'references', 'react-demo.tsx'))
  .filter((file) => existsSync(file));

describe('typed projection demos', () => {
  it('exist for the component skills', () => {
    expect(demos.length).toBeGreaterThan(0);
  });

  for (const file of demos) {
    it(`${file.split('/skills/')[1]} never relies on the autoFocus prop`, () => {
      const code = readFileSync(file, 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '');
      expect(code).not.toMatch(/\bautoFocus\b/);
    });
  }
});
