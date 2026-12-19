import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SKILLS = resolve(import.meta.dirname, '../../skills');

// A component that contains another auk component - a dialog's buttons, a popover's
// trigger and close - builds with that component when the project has it, and falls
// back to plain HTML when it does not. That only happens if the skill tells the agent
// which components it contains, so a reference whose markup uses another component's
// root class must name that component's skill in its SKILL.md.
const skills = readdirSync(SKILLS).filter((name) => name.startsWith('ui-'));

const componentSlugs = skills
  .filter((name) => existsSync(join(SKILLS, name, 'references', `${name}.md`)))
  .map((name) => name.slice('ui-'.length));

function htmlFences(markdown: string): string {
  return [...markdown.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1]).join('\n');
}

function siblingsUsed(skill: string): string[] {
  const own = skill.slice('ui-'.length);
  const html = htmlFences(readFileSync(join(SKILLS, skill, 'references', `${skill}.md`), 'utf8'));
  const used = new Set<string>();
  for (const [, classes] of html.matchAll(/class="([^"]*)"/g)) {
    for (const cls of classes.split(/\s+/)) {
      const slug = cls.startsWith('auk-') ? cls.slice('auk-'.length) : '';
      if (slug && slug !== own && componentSlugs.includes(slug)) used.add(slug);
    }
  }
  return [...used].sort();
}

const composites = skills
  .filter((skill) => existsSync(join(SKILLS, skill, 'references', `${skill}.md`)))
  .map((skill) => ({ skill, siblings: siblingsUsed(skill) }))
  .filter(({ siblings }) => siblings.length > 0);

describe('skills that contain other auk components', () => {
  it('include the dialog and the popover', () => {
    expect(composites.map(({ skill }) => skill)).toEqual(
      expect.arrayContaining(['ui-dialog', 'ui-popover']),
    );
  });

  for (const { skill, siblings } of composites) {
    it(`${skill} names every auk component its markup contains`, () => {
      const body = readFileSync(join(SKILLS, skill, 'SKILL.md'), 'utf8');
      const missing = siblings.filter((slug) => !body.includes(`ui-${slug}`));
      expect(missing.map((slug) => `ui-${slug}`), `${skill}/SKILL.md does not name`).toEqual([]);
    });
  }
});
