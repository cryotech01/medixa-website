import { describe, expect, it } from 'vitest';

import { momentInBox, momentOf } from '@/lib/format/dates';
import { formatMoney, paiseOf } from '@/lib/format/money';

describe('an amount typed in rupees', () => {
  it.each([
    ['2500', 250_000],
    ['1,25,000', 12_500_000],
    [' ₹ 500.5 ', 50_050],
    ['19.99', 1_999],
    ['0', 0],
  ])('%j is counted in paise', (text, paise) => {
    expect(paiseOf(text)).toBe(paise);
  });

  it.each(['', 'free', '-5', '1.234', '1e5', '2500 to 5000'])('%j is refused', (text) => {
    expect(paiseOf(text)).toBeUndefined();
  });

  it('is shown the Indian way', () => {
    expect(formatMoney(12_500_000)).toBe('₹1,25,000');
  });
});

describe('a box for a day and a time', () => {
  it('holds Indian time, and gives the same moment back', () => {
    expect(momentInBox('2027-01-03T20:00:00.000Z')).toBe('2027-01-04T01:30');
    expect(Date.parse(momentOf('2027-01-04T01:30'))).toBe(Date.parse('2027-01-03T20:00:00.000Z'));
    // Midnight is 00, not 24.
    expect(momentInBox('2027-01-03T18:30:00.000Z')).toBe('2027-01-04T00:00');
  });
});
