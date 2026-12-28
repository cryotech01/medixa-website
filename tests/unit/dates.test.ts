import { describe, expect, it } from 'vitest';

import { dayAfter, daysUntil } from '../../src/lib/format/dates';

describe('days of a date box, by the calendar in India', () => {
  // 28 December 23:30 in London is already the 29th in India.
  const lateEvening = Date.parse('2026-12-28T23:30:00Z');

  it('counts from the Indian day, over a new year', () => {
    expect(dayAfter(lateEvening, 0)).toBe('2026-12-29');
    expect(dayAfter(lateEvening, 30)).toBe('2027-01-28');
    expect(daysUntil('2026-12-29', lateEvening)).toBe(0);
    expect(daysUntil('2026-12-30', lateEvening)).toBe(1);
    expect(daysUntil('2027-01-28', lateEvening)).toBe(30);
  });

  it('gives no number for an empty box', () => {
    expect(daysUntil('', lateEvening)).toBeNaN();
  });
});
