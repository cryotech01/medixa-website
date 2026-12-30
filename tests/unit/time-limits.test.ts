import { describe, expect, it } from 'vitest';

import { isUntil, later } from '@/lib/format/dates';

describe('a time limit after a moment', () => {
  const end = later('2026-12-25T05:00:00.000Z', 7);

  it('is counted in whole days', () => {
    expect(end).toBe('2027-01-01T05:00:00.000Z');
  });

  it('still holds at its last moment, and not after it', () => {
    expect(isUntil(end, Date.parse(end))).toBe(true);
    expect(isUntil(end, Date.parse(end) + 1)).toBe(false);
  });
});
