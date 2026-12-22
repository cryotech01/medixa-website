import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

// Reads the colour roles from tokens.css (resolving var() references) and checks WCAG 2.2 contrast for every pair
// the design uses (design §7.1). A token change that breaks contrast fails here.
const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
const declared = new Map([...css.matchAll(/--color-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));

function color(role: string): string {
  const value = declared.get(role);
  if (!value) throw new Error(`No --color-${role} in tokens.css`);
  const reference = /^var\(--color-([\w-]+)\)$/.exec(value);
  return reference ? color(reference[1]!) : value;
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(foreground: string, background: string): number {
  const [light, dark] = [luminance(color(foreground)), luminance(color(background))].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
}

describe('colour contrast (WCAG AA)', () => {
  const textPairs: [string, string][] = [
    ['ink', 'surface'],
    ['ink', 'surface-alt'],
    ['muted', 'surface'],
    ['muted', 'surface-alt'],
    ['primary', 'surface'],
    ['primary', 'surface-alt'],
    ['primary-hover', 'surface'],
    ['accent', 'surface'],
    ['success', 'surface'],
    ['warning', 'surface'],
    ['danger', 'surface'],
    ['brand-white', 'primary'],
    ['brand-white', 'primary-hover'],
    ['brand-white', 'surface-dark'],
    ['brand-white', 'danger'],
    ['ink', 'primary-soft'],
    ['muted', 'primary-soft'],
    ['primary', 'primary-soft'],
  ];

  it.each(textPairs)('%s text on %s is at least 4.5:1', (foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });

  it('form-control borders are at least 3:1 on both light surfaces', () => {
    expect(contrast('control-border', 'surface')).toBeGreaterThanOrEqual(3);
    expect(contrast('control-border', 'surface-alt')).toBeGreaterThanOrEqual(3);
  });

  it('the focus ring is at least 3:1 on light surfaces', () => {
    expect(contrast('focus', 'surface')).toBeGreaterThanOrEqual(3);
    expect(contrast('focus', 'surface-alt')).toBeGreaterThanOrEqual(3);
  });

  it('keeps the brand colours exactly as supplied', () => {
    expect(color('brand-blue')).toBe('#005b96');
    expect(color('brand-red')).toBe('#ce202a');
    expect(color('brand-charcoal')).toBe('#2a333e');
    expect(color('brand-grey')).toBe('#f4f6f8');
    expect(color('brand-silver')).toBe('#d9dee4');
  });
});
