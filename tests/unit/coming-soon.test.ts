import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const html = readFileSync('coming-soon/index.html', 'utf8');
const css = readFileSync('coming-soon/style.css', 'utf8');

describe('coming soon page', () => {
  it('has no scripts and links to nothing on the website', () => {
    expect(html).not.toContain('<script');
    const links = [...html.matchAll(/<a\s[^>]*href="([^"]*)"/g)].map((match) => match[1]);
    expect(links).toEqual(['mailto:support@dotmedixa.com']);
  });

  it('includes every file it uses', () => {
    const files = [...html.matchAll(/(?:href|src)="(\/[^"]+)"/g)].map((match) => match[1]);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) expect(existsSync(`coming-soon${file}`), file).toBe(true);
  });

  it('moves only when the visitor has not asked for reduced motion', () => {
    const [still, moving] = css.split('@media (prefers-reduced-motion: no-preference)');
    expect(still).not.toMatch(/animation|transition/);
    expect(moving).toContain('animation-play-state: paused');
  });
});
